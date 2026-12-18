//! WASI has no virtual memory API. Every call fails, which only the JIT
//! makes, and a browser build of `cheby` never starts one (the playground
//! spike, vendor/region/CHEBY.md).

use crate::{Error, Protection, Region, Result};
use std::io;

/// A WebAssembly page.
pub fn page_size() -> usize {
  65_536
}

fn unsupported() -> Error {
  Error::SystemCall(io::Error::from(io::ErrorKind::Unsupported))
}

pub unsafe fn alloc(_base: *const (), _size: usize, _protection: Protection) -> Result<*const ()> {
  Err(unsupported())
}

pub unsafe fn free(_base: *const (), _size: usize) -> Result<()> {
  Err(unsupported())
}

pub unsafe fn protect(_base: *const (), _size: usize, _protection: Protection) -> Result<()> {
  Err(unsupported())
}

pub fn lock(_base: *const (), _size: usize) -> Result<()> {
  Err(unsupported())
}

pub fn unlock(_base: *const (), _size: usize) -> Result<()> {
  Err(unsupported())
}

pub struct QueryIter;

impl QueryIter {
  pub fn new(_origin: *const (), _size: usize) -> Result<Self> {
    Err(unsupported())
  }

  pub fn upper_bound(&self) -> usize {
    0
  }
}

impl Iterator for QueryIter {
  type Item = Result<Region>;

  fn next(&mut self) -> Option<Self::Item> {
    None
  }
}
