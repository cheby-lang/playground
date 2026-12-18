# Pancake Tower

At the Flip & Fold diner, everything comes in piles. Pancakes are piled on
the griddle, clean plates are piled by the sink, and order tickets are
piled on a spike by the till. In every pile you can only reach the top.

Bruno, the cook, wants one piece of code for all of his piles. The stub
declares a generic type for it:

```text
pub type Stack<T> {
  items: List<T>,
}
```

A `Stack<String>` can pile up pancakes by flavour, a `Stack<Int>` plate
numbers, and a `Stack<Ticket>` order tickets. Keep the top of the stack
at the front of `items`. The tests only use your functions, never
`items` directly.

## 1. Start a pile

Write `new`, which returns an empty stack, and `push`, which puts an item
on top of a stack.

## 2. Look at the top

Write `peek`, which returns the top item of a stack without taking it,
or `None` when the stack is empty.

## 3. Take the top

Write `pop`, which takes the top item off a stack. It returns the item
together with the rest of the stack, or `None` when the stack is empty.

```text
pop(push(push(new(), "plain"), "blueberry"))
// Some(("blueberry", the stack with just "plain"))
```

## 4. Count

Write `size`, which returns how many items a stack holds.

## 5. Syrup for everyone

Write `map`, which applies a function to every item and returns a stack
of the results, in the same order. The new stack may hold a different
type from the original: a function from a plate number to a `String`
turns a `Stack<Int>` into a `Stack<String>`.

## 6. The spatula flip

Bruno's favourite trick: he slides his spatula under the top `count`
items and flips them over, so that their order turns around while the
rest of the pile stays as it is. Write `flip`. When `count` is larger
than the stack, the whole stack is flipped, and a `count` of 0 or less
changes nothing.

```text
top: A B C D E   flip 3   top: C B A D E
```
