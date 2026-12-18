# Hints

## Task 1

- `fiber::spawn(scope, f)` starts a fiber; `f` is a function with no
  parameters, `fn() { … }`.
- The fiber should call `count_stars(patch)`.

## Task 2

- Open the scope with `use scope <- fiber::scope()`. The rest of the function is
  its body, and the scope wraps the body's value in `Ok`.
- A job is already a function with no parameters, so you can spawn it as it is.
- Spawn every job first, with `list::map`, and only then join the fibers, with
  another `list::map`. Joining each fiber right after spawning it runs the jobs
  one at a time.

## Task 3

- `start_telescope` from task 1 does the spawning for one patch.
- The shape of the function is the same as in task 2.

## Task 4

- `case survey(patches) { … }` with an arm for `Ok(counts)` and one for
  `Err(failure)`.
- `list::sum(counts, 0)` adds the counts up, and `fiber::message(failure)`
  reads the panic's message.
- Interpolation takes names only, so bind each value with `let` first.

## Task 5

- Look up `cheby doc fiber::map`. It does all the work.
