//! Computes the playground's build ID (D-957, D-2453) and writes
//! `$OUT_DIR/build_id.rs`, which `src/lib.rs` includes.
//!
//! The ID is `cheby_cli`'s, over the same inputs, with settings that name the
//! playground instead of cargo's profile and target: the native `prefill`
//! that fills the cache and the WebAssembly module that reads it are two
//! builds of this crate, and must agree. It is then hashed again with this
//! crate's own inputs, its sources, `Cargo.toml` and `Cargo.lock`, and the
//! vendored crates that its `[patch]` names, so a cache that an older
//! playground filled is never read.

use std::error::Error;
use std::path::{Path, PathBuf};
use std::{env, fs};

use siphasher::sip128::{Hasher128 as _, SipHasher13};

#[path = "../cheby/crates/cheby_cli/build.rs"]
#[expect(
    dead_code,
    reason = "the script's `main` and its stamps are `cheby_cli`'s"
)]
mod cli;

/// The encoding's version: a change of the encoding changes every ID.
const TAG: &str = "cheby-playground-build-id-v1";

/// This crate's inputs, relative to it.
const OWN: [&str; 3] = ["src", "Cargo.toml", "Cargo.lock"];

/// The vendored crates, relative to the workspace.
const VENDORED: [&str; 2] = ["vendor/cranelift-jit", "vendor/region"];

fn main() -> Result<(), Box<dyn Error>> {
    let crate_dir =
        PathBuf::from(env::var_os("CARGO_MANIFEST_DIR").ok_or("no CARGO_MANIFEST_DIR")?);
    // The repository, and the checkout of the compiler in it (a submodule).
    let repo = crate_dir.join("..");
    let workspace = repo.join("cheby");
    let out_dir = PathBuf::from(env::var_os("OUT_DIR").ok_or("no OUT_DIR")?);
    // Not cargo's: the profile and the target of `prefill` differ from the
    // module's. Neither build runs native code it compiled, so the runtime
    // ID does not matter; its sources are inputs.
    let settings = cli::Settings {
        profile: "playground".to_owned(),
        target: "wasm32-wasip1".to_owned(),
        debug_assertions: false,
        sanitize: String::new(),
        runtime_id: String::new(),
    };
    for dir in [
        "crates",
        "runtime-js",
        "std",
        "Cargo.lock",
        "rust-toolchain.toml",
    ] {
        println!("cargo::rerun-if-changed=../cheby/{dir}");
    }
    for dir in VENDORED {
        println!("cargo::rerun-if-changed=../{dir}");
    }
    for own in OWN {
        println!("cargo::rerun-if-changed={own}");
    }
    let base = cli::compute(&workspace, &settings)?;
    let mut h = SipHasher13::new_with_keys(0, 0);
    field(&mut h, TAG.as_bytes());
    field(&mut h, &base);
    let mut files = Vec::new();
    for own in OWN {
        collect(
            &crate_dir,
            own,
            &format!("playground/compiler/{own}"),
            &mut files,
        )?;
    }
    for dir in VENDORED {
        collect(&repo, dir, dir, &mut files)?;
    }
    files.sort();
    field(&mut h, &u64::try_from(files.len())?.to_le_bytes());
    for (rel, path) in &files {
        field(&mut h, rel.as_bytes());
        field(&mut h, &fs::read(path)?);
    }
    let id = h.finish128().as_bytes();
    let bytes: Vec<String> = id.iter().map(|b| format!("0x{b:02x}")).collect();
    fs::write(
        out_dir.join("build_id.rs"),
        format!("[{}]\n", bytes.join(", ")),
    )?;
    Ok(())
}

/// Adds the file or every file under `root/rel` to `out`, by the path
/// that names it in the ID, skipping names that start with `.` (D-1116).
fn collect(
    root: &Path,
    rel: &str,
    named: &str,
    out: &mut Vec<(String, PathBuf)>,
) -> Result<(), Box<dyn Error>> {
    let path = root.join(rel);
    if path.is_file() {
        out.push((named.to_owned(), path));
        return Ok(());
    }
    for entry in fs::read_dir(&path)? {
        let entry = entry?;
        let name = entry.file_name();
        let name = name.to_str().ok_or("a file name that is not UTF-8")?;
        if name.starts_with('.') {
            continue;
        }
        collect(
            root,
            &format!("{rel}/{name}"),
            &format!("{named}/{name}"),
            out,
        )?;
    }
    Ok(())
}

/// Appends one length-prefixed field.
fn field(h: &mut SipHasher13, bytes: &[u8]) {
    let len = u64::try_from(bytes.len()).unwrap_or(u64::MAX);
    std::hash::Hasher::write(h, &len.to_le_bytes());
    std::hash::Hasher::write(h, bytes);
}
