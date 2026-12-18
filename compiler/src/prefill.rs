//! Fills a build cache with std's records for the playground (D-2450): it
//! checks and builds, as a development build and a release build, a program
//! for `js` that imports every module of std, in a cache of its own. That
//! stores std's front records and its JS records with std's evaluated
//! constants. A browser that reads the cache never checks std or evaluates
//! its constants. `web/build.mjs` ships the part of it that the WebAssembly
//! module reads (D-2454).
//!
//!     prefill <cache dir>

use std::path::{Path, PathBuf};

/// The std modules under `dir`, whose module path is `prefix`, sorted.
fn std_modules(dir: &Path, prefix: &str, out: &mut Vec<String>) {
    let mut entries: Vec<_> = std::fs::read_dir(dir)
        .expect("std's sources")
        .map(|entry| entry.expect("std's sources").path())
        .collect();
    entries.sort();
    for path in entries {
        let Some(stem) = path.file_stem().and_then(|stem| stem.to_str()) else {
            continue;
        };
        if path.is_dir() {
            std_modules(&path, &format!("{prefix}::{stem}"), out);
        } else if path.extension().is_some_and(|ext| ext == "cheby") {
            out.push(format!("{prefix}::{stem}"));
        }
    }
}

fn main() {
    let Some(dir) = std::env::args_os().nth(1).map(PathBuf::from) else {
        eprintln!("usage: prefill <cache dir>");
        std::process::exit(2);
    };
    let work = std::env::temp_dir().join(format!("cheby-prefill-{}", std::process::id()));
    let src = work.join("src");
    std::fs::create_dir_all(&src).expect("a temporary package");
    std::fs::write(
        work.join("cheby.toml"),
        "name = \"prefill\"\nversion = \"0.1.0\"\ntargets = [\"js\"]\n",
    )
    .expect("a manifest");
    let mut modules = Vec::new();
    let std_dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("../cheby/std");
    std_modules(&std_dir, "std", &mut modules);
    let imports: String = modules
        .iter()
        .map(|module| format!("import {module}\n"))
        .collect();
    let main =
        format!("//! Every module of std.\n\n{imports}\nfn main() {{\n  io::println(\"hi\")\n}}\n");
    std::fs::write(src.join("main.cheby"), main).expect("a module");
    std::fs::create_dir_all(&dir).expect("the cache directory");
    let dir = dir.canonicalize().expect("the cache directory");
    let root = work.display().to_string();
    let cache = dir.display().to_string();
    println!("{} std modules", modules.len());
    for op in ["check", "build"] {
        for release in [false, true] {
            let request =
                serde_json::json!({ "op": op, "root": root, "cache": cache, "release": release });
            let response = cheby_playground::call(&request.to_string());
            let parsed: serde_json::Value = serde_json::from_str(&response).expect("JSON");
            println!(
                "{op} release={release}: ok={} ms={}",
                parsed["ok"], parsed["ms"]
            );
            if parsed["ok"] != serde_json::Value::Bool(true) {
                eprintln!("{response}");
                std::process::exit(1);
            }
        }
    }
    let _ = std::fs::remove_dir_all(&work);
}
