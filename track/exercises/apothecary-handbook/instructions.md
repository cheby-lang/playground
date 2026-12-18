# Apothecary Handbook

Old Mother Wort has run the apothecary on Fennick Lane for fifty years. Her
measures are the talk of the guild: twenty drops to the spoon, twelve spoons to
the flask, and never a drop wasted. The guild wants to use her measuring code in
every shop, and the guild's scribes have one demand. Every promise in the
handbook must come with an example, and every example must run, because a
handbook that lies poisons people.

`src/measures.cheby` already has its doc comments, and some of their examples.
Where an example is still missing, a `todo` stands in its place, so the Test
button shows it failing, as `doc to_drops 2` or `doc mix`.

## 1. Count the drops

Write `to_drops`. Its first example is already written: it is the
specification. Make it pass.

## 2. Read an amount out loud

Write `describe`. Its first example shows the rules. The flasks come first,
then the spoons, then the drops, separated by `, `. A part that is zero is
left out. One of a measure has no `s`: `1 drop` but `2 drops`. No drops at
all is `nothing`.

The second example asks a question: what does the shop say for 500 drops?
Work it out by hand, and write the answer in place of the `todo`.

## 3. Mix two amounts

Write `mix`, which pours two amounts together. The result comes in the
largest measure that holds it exactly: whole flasks in `Flasks`, otherwise
whole spoons in `Spoons`, otherwise `Drops`. Nothing at all is `Drops(0)`.

Then replace the `todo` of its example with two mixes of your own: one that
comes out in drops and one that comes out in flasks.

## 4. Pour some out

Write `pour`, which takes drops out of an amount and gives what is left, in
the largest measure as `mix` does. Pouring more than the amount holds is a
mistake of the caller, so `pour` panics.

Its second example should show that panic. Write it, and tag it so that a panic
is what makes it pass.

## 5. The front page

Two examples are left:

- On `to_drops`, show that a bare number such as `240` is no amount: the call
  does not compile, because the measure is missing. Tag the example so that a
  compile error is what makes it pass.
- At the top of the module, the `//!` comment needs an example that shows the
  measures at work together: mix something, pour some of it out, and describe
  what is left. The scribes will put it on the first page of the handbook.
