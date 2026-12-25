//! The compiler of the playground: `cheby check` and `cheby build --target
//! js --bundle` of a package whose files are in a WASI file system, which a
//! browser keeps in memory.
//!
//! The host calls [`call`] with a JSON request and gets a JSON response.
//! In WebAssembly the exports [`cheby_alloc`], [`cheby_free`] and
//! [`cheby_call`] carry the bytes. The module keeps its state between
//! calls, so std's front end, which the driver holds in memory, is built
//! once per page.
//!
//! The build cache is a directory too. The site ships it filled with std's
//! records by [`prefill`](../prefill/index.html), so the browser never
//! checks or compiles std itself, and never needs the JIT, which evaluates
//! std's constants. The package's constants are evaluated through the JS
//! back end (D-2448): in WebAssembly the host's import `cheby_host.eval`
//! runs the program that evaluates them, and [`cheby_init`] installs it.

use std::path::{Path, PathBuf};
use std::time::Instant;

use cheby_driver::cache::{BuildId, CacheEnv, CacheLog};
use cheby_driver::{
    BuildOptions, BuildOutcome, Cache, CheckOptions, CheckOutput, JsOutput, PageTest, PreparedTests, Profile,
    Target, TestOptions,
};
use serde_json::{Value, json};

/// The build ID of the playground's cache (D-957, D-2453), which `build.rs`
/// computes. The native `prefill` that fills the cache and the WebAssembly
/// module that reads it get the same one from the same sources.
pub const BUILD_ID: BuildId = BuildId(include!(concat!(env!("OUT_DIR"), "/build_id.rs")));

/// Runs one request and returns its response.
///
/// A request is `{ "op": "check" | "build" | "format", ... }`:
///
/// - `check`: `root` and `cache` are directories; gives `diagnostics`,
///   the text `cheby check` prints, and `ok`.
/// - `build`: as `check`, plus `release`; gives `diagnostics`, `ok`
///   and, when `ok`, `program`, one ES module that exports `run`.
/// - `test`: as `build`, plus `filter`, the text a test's full name must
///   contain, and `seed`; gives `diagnostics`, `ok`, and when `ok`
///   `program`, one ES module whose `run` runs the tests one at a time
///   (`runtime-js/testpage.mjs`, D-2457), or null when no test is selected,
///   `tests`, each `{ module, name, shouldPanic }` in the order of the
///   program's, `judged`, the examples the check alone judged, each
///   `{ after, module, name, failure }`, and `filteredOut`.
/// - `mir`: as `check`; gives `ok`, `diagnostics` and `mir`, the text
///   `cheby build --emit mir` writes.
/// - `doc`: `root` and `query`, a module, an item or a name, as `cheby doc
///   PATH` takes it; gives `json`, the lines that `cheby doc --format json`
///   prints, or `error`.
/// - `format`: `text`; gives `text`, or `error`.
/// - `lsp`: `messages`, the client's messages, the first of them
///   `initialize`; gives `sent`, the server's messages, `wake`, the
///   milliseconds until the host calls again with none, or null, and
///   `ended`, the server's status once it has ended (WebAssembly only).
///
/// A `check`, a `build` or a `test` of a package whose code needs a
/// capability that its `cheby.toml` does not declare (E0086 and E0087) also
/// has `declare`, `{ help, manifest }`: the help of the error and the text of
/// `cheby.toml` with the line that the help gives (D-3010).
///
/// Every response has `ms`, the time the request took.
#[must_use]
pub fn call(request: &str) -> String {
    let start = Instant::now();
    let mut response = match serde_json::from_str::<Value>(request) {
        Ok(request) => dispatch(&request),
        Err(error) => json!({ "error": format!("not a request: {error}") }),
    };
    if let Value::Object(fields) = &mut response {
        let ms = start.elapsed().as_secs_f64() * 1000.0;
        fields.insert("ms".to_owned(), json!(ms));
    }
    response.to_string()
}

fn dispatch(request: &Value) -> Value {
    let text = |key: &str| request.get(key).and_then(Value::as_str).unwrap_or_default();
    match text("op") {
        "check" => with_cache(text("cache"), |cache| check(Path::new(text("root")), cache)),
        "build" => with_cache(text("cache"), |cache| {
            build(Path::new(text("root")), profile(request), cache)
        }),
        "test" => {
            let options = TestOptions {
                filter: Some(text("filter")).filter(|filter| !filter.is_empty()).map(str::to_owned),
                profile: profile(request),
                seed: request.get("seed").and_then(Value::as_i64).unwrap_or(0),
                ..TestOptions::default()
            };
            with_cache(text("cache"), |cache| test(Path::new(text("root")), &options, cache))
        }
        "mir" => mir(Path::new(text("root"))),
        "doc" => doc(Path::new(text("root")), text("query")),
        "format" => format(text("text")),
        #[cfg(target_family = "wasm")]
        "lsp" => lsp::call(request.get("messages")),
        other => json!({ "error": format!("unknown op `{other}`") }),
    }
}

/// Opens the cache at `dir` for one request.
fn with_cache(dir: &str, f: impl FnOnce(&Cache) -> Value) -> Value {
    let env = CacheEnv {
        cheby_cache: Some(PathBuf::from(dir).into_os_string()),
        ..CacheEnv::default()
    };
    let log = CacheLog::from_var(std::env::var_os("CHEBY_CACHE_LOG"));
    let (cache, _fallback) = match Cache::open(&env, BUILD_ID, log) {
        Ok(opened) => opened,
        Err(error) => return json!({ "error": format!("cannot open the cache: {error}") }),
    };
    let response = f(&cache);
    let _ = cache.finish(false);
    response
}

fn check(root: &Path, cache: &Cache) -> Value {
    let options = CheckOptions {
        target: Some(Target::Js),
        deny_warnings: false,
    };
    match cheby_driver::check_cached(root, &options, cache) {
        Ok(out) => json!({
            "ok": !out.has_errors(),
            "diagnostics": out.render(),
            "declare": declare(root, &out),
        }),
        Err(error) => json!({ "ok": false, "diagnostics": format!("error: {error}\n") }),
    }
}

/// The manifest of the package at `root` with the capabilities that its code
/// needs, when it declares too few (E0086 and E0087): `{ help, manifest }`.
/// Each such error's help writes the package's whole set (cheby's D-2805), so
/// the first one is enough. Null when nothing is missing.
fn declare(root: &Path, out: &CheckOutput) -> Value {
    let Ok(manifest) = std::fs::read_to_string(root.join("cheby.toml")) else {
        return Value::Null;
    };
    out.render_json()
        .lines()
        .filter_map(|line| serde_json::from_str::<Value>(line).ok())
        .filter(|one| matches!(one["code"].as_str(), Some("E0086" | "E0087")))
        .flat_map(|one| one["helps"].as_array().cloned().unwrap_or_default())
        .find_map(|help| {
            let text = edited(&manifest, help["edits"].as_array()?)?;
            Some(json!({ "help": help["message"], "manifest": text }))
        })
        .unwrap_or(Value::Null)
}

/// `manifest` after `edits`, a help's edits as `cheby check --format json`
/// gives them, or `None` when there are none or one is of another file.
fn edited(manifest: &str, edits: &[Value]) -> Option<String> {
    let offset = |edit: &Value, key: &str| usize::try_from(edit[key].as_u64()?).ok();
    let mut text = manifest.to_owned();
    // From the last to the first, so that the offsets before one still hold.
    for edit in edits.iter().rev() {
        let range = offset(edit, "start")?..offset(edit, "end")?;
        if edit["file"] != "cheby.toml" || text.get(range.clone()).is_none() {
            return None;
        }
        text.replace_range(range, edit["replacement"].as_str()?);
    }
    (!edits.is_empty()).then_some(text)
}

/// The profile a request asks for with `release`.
fn profile(request: &Value) -> Profile {
    if request.get("release").and_then(Value::as_bool) == Some(true) {
        Profile::Release
    } else {
        Profile::Debug
    }
}

fn build(root: &Path, profile: Profile, cache: &Cache) -> Value {
    let program = root.join("build").join("program.mjs");
    let options = BuildOptions {
        output: Some(program.clone()),
        profile,
        ..BuildOptions::default()
    };
    let js = JsOutput {
        bundle: true,
        minify: false,
        source_maps: false,
    };
    let mut warnings = String::new();
    let built = cheby_driver::build_js(root, &options, js, cache, &mut |out| {
        warnings = out.render();
    });
    match built {
        Ok(BuildOutcome::Linked { .. }) => match std::fs::read_to_string(&program) {
            Ok(text) => json!({ "ok": true, "diagnostics": warnings, "program": text }),
            Err(error) => json!({ "ok": false, "diagnostics": format!("error: {error}\n") }),
        },
        Ok(BuildOutcome::CompileFailed(out) | BuildOutcome::Compiled(out)) => {
            json!({
                "ok": false,
                "diagnostics": out.render(),
                "declare": declare(root, &out),
            })
        }
        Err(error) => json!({ "ok": false, "diagnostics": format!("error: {error}\n") }),
    }
}

fn test(root: &Path, options: &TestOptions, cache: &Cache) -> Value {
    let prepared = match cheby_driver::prepare_test_page_cached(root, options, cache) {
        Ok(prepared) => prepared,
        Err(error) => return json!({ "ok": false, "diagnostics": format!("error: {error}\n") }),
    };
    let program = match prepared {
        PreparedTests::CompileFailed(out) => {
            return json!({
                "ok": false,
                "diagnostics": out.render(),
                "declare": declare(root, &out),
            });
        }
        PreparedTests::Ready(program) => program,
    };
    let page = program.into_page();
    let test = |test: &PageTest| {
        json!({ "module": test.module, "name": test.name, "shouldPanic": test.should_panic })
    };
    json!({
        "ok": true,
        "diagnostics": page.output.render(),
        "program": page.program,
        "tests": page.tests.iter().map(test).collect::<Vec<_>>(),
        "judged": page
            .judged
            .iter()
            .map(|(after, one, failure)| {
                json!({ "after": after, "module": one.module, "name": one.name, "failure": failure })
            })
            .collect::<Vec<_>>(),
        "filteredOut": page.filtered_out,
        "noPanic": PageTest::NO_PANIC,
    })
}

fn mir(root: &Path) -> Value {
    match cheby_driver::dump_mir(root) {
        Ok((out, mir)) => json!({ "ok": !out.has_errors(), "diagnostics": out.render(), "mir": mir }),
        Err(error) => json!({ "ok": false, "diagnostics": format!("error: {error}\n") }),
    }
}

fn doc(root: &Path, query: &str) -> Value {
    let index = match cheby_driver::analysis::api_index(Some(root)) {
        Ok((index, _unread)) => index,
        Err(error) => return json!({ "error": error.message() }),
    };
    match cheby_doc::lookup(&index, query) {
        Some(found) => json!({ "json": cheby_doc::render_json(&found) }),
        None => json!({ "error": format!("nothing is named `{query}`") }),
    }
}

fn format(text: &str) -> Value {
    match cheby_fmt::format_source(text, 100) {
        Ok(text) => json!({ "text": text }),
        Err(error) => json!({ "error": format!("{error:?}") }),
    }
}

/// `cheby lsp` on the caller's thread ([`cheby_lsp::Inline`]).
#[cfg(target_family = "wasm")]
mod lsp {
    use std::cell::RefCell;

    use cheby_lsp::{Inline, ServerOptions};
    use lsp_server::Message;
    use serde_json::{Value, json};

    thread_local! {
        static SERVER: RefCell<Option<Inline>> = const { RefCell::new(None) };
    }

    /// Hands the server `messages` and runs it until it waits.
    pub(super) fn call(messages: Option<&Value>) -> Value {
        let messages: Vec<Message> = match messages.cloned().map(serde_json::from_value) {
            Some(Ok(messages)) => messages,
            Some(Err(error)) => return json!({ "error": format!("not LSP messages: {error}") }),
            None => Vec::new(),
        };
        SERVER.with_borrow_mut(|server| {
            let mut messages = messages.into_iter();
            if server.is_none() {
                let Some(first) = messages.next() else {
                    return json!({ "error": "the server has not started" });
                };
                let options = ServerOptions {
                    build: super::BUILD_ID,
                    child: None,
                };
                match Inline::start(first, options) {
                    Ok(started) => *server = Some(started),
                    Err(error) => return json!({ "error": error }),
                }
            }
            let Some(inline) = server.as_mut() else {
                return json!({ "error": "the server has not started" });
            };
            for message in messages {
                inline.send(message);
            }
            let turn = inline.turn();
            if turn.ended.is_some() {
                *server = None;
            }
            json!({
                "sent": turn.sent,
                "wake": turn.wake.map(|wake| wake.as_secs_f64() * 1000.0),
                "ended": turn.ended,
            })
        })
    }
}

/// Evaluates the constants of the package through the JS back end with the
/// host's `cheby_host.eval` (D-2448). The host calls it once, before any
/// request.
#[cfg(target_family = "wasm")]
#[unsafe(no_mangle)]
pub extern "C" fn cheby_init() {
    let _ = cheby_driver::evaluate_constants_with(host::evaluate);
}

/// The host's side of evaluating constants.
#[cfg(target_family = "wasm")]
mod host {
    #[link(wasm_import_module = "cheby_host")]
    unsafe extern "C" {
        /// Runs the ES module in `[ptr, ptr + len)` and calls its `run`.
        /// Gives memory from [`super::cheby_alloc`] that holds 4
        /// little-endian bytes, 0 when it ran and 1 when it did not, 4 of
        /// length, then that many bytes of UTF-8: what `run` returned or
        /// why it did not run.
        #[link_name = "eval"]
        fn host_eval(ptr: *const u8, len: usize) -> *mut u8;
    }

    /// A [`cheby_driver::JsEvaluator`] that hands the program to the host.
    pub(super) fn evaluate(program: &str) -> Result<String, String> {
        // SAFETY: the host reads `program`'s bytes and returns what the
        // import's documentation says.
        let at = unsafe { host_eval(program.as_ptr(), program.len()) };
        if at.is_null() {
            return Err("the host gave nothing".to_owned());
        }
        let word = |offset: usize| {
            let mut bytes = [0u8; 4];
            // SAFETY: the host's answer starts with 8 bytes.
            unsafe { std::ptr::copy_nonoverlapping(at.add(offset), bytes.as_mut_ptr(), 4) };
            u32::from_le_bytes(bytes)
        };
        let failed = word(0) != 0;
        let len = usize::try_from(word(4)).unwrap_or(usize::MAX);
        // SAFETY: the host wrote `len` bytes after the 8 of the header.
        let text = unsafe { std::slice::from_raw_parts(at.add(8), len) };
        let text = String::from_utf8_lossy(text).into_owned();
        // SAFETY: the host had `cheby_alloc` give these 8 + `len` bytes.
        unsafe { super::cheby_free(at, len.saturating_add(8)) };
        if failed { Err(text) } else { Ok(text) }
    }
}

/// The response of the last [`cheby_call`], kept until the next one: its
/// length, as 4 little-endian bytes, then its bytes.
static LAST: std::sync::Mutex<Vec<u8>> = std::sync::Mutex::new(Vec::new());

/// Allocates `len` bytes for the host to write a request into.
#[unsafe(no_mangle)]
pub extern "C" fn cheby_alloc(len: usize) -> *mut u8 {
    let mut bytes = Vec::<u8>::with_capacity(len);
    let ptr = bytes.as_mut_ptr();
    std::mem::forget(bytes);
    ptr
}

/// Frees what [`cheby_alloc`] gave.
///
/// # Safety
///
/// `ptr` and `len` are a pair that [`cheby_alloc`] returned and was given.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cheby_free(ptr: *mut u8, len: usize) {
    // SAFETY: forwarded from the caller.
    drop(unsafe { Vec::from_raw_parts(ptr, 0, len) });
}

/// Runs the request in `[ptr, ptr + len)` and returns where its response
/// is: 4 bytes of length, then the bytes, valid until the next call.
///
/// # Safety
///
/// `[ptr, ptr + len)` is memory that [`cheby_alloc`] gave, holding UTF-8.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cheby_call(ptr: *const u8, len: usize) -> *const u8 {
    // SAFETY: forwarded from the caller.
    let bytes = unsafe { std::slice::from_raw_parts(ptr, len) };
    let response = call(&String::from_utf8_lossy(bytes));
    let mut last = LAST
        .lock()
        .unwrap_or_else(std::sync::PoisonError::into_inner);
    last.clear();
    let length = u32::try_from(response.len()).unwrap_or(u32::MAX);
    last.extend_from_slice(&length.to_le_bytes());
    last.extend_from_slice(response.as_bytes());
    last.as_ptr()
}
