# Instructions

Hesperine Station sits at the crossroads of three trade lanes, and every ship that docks there
must carry a registry code. Pilots read codes over crackling radios and type them in with
gloves on, so the code has two check digits that catch almost every slip of a finger. The
harbour master, Commander Adaeze Vell, wants the station's computer to issue new codes and
check the ones that ships send in.

A registry code is `SR`, two check digits, and the ship's **hull name**: one or more capital
letters and digits. `SR13NOVA7` is the code of the hull `NOVA7`.

## Turning text into a number

The check digits come from treating text as one big number. Each digit stands for itself,
and each letter for two digits: `A` is `10`, `B` is `11`, and so on up to `Z`, which is
`35`. So `NOVA7` is the number `232431107`: `23`, `24`, `31`, `10` and `7`.

A long hull name gives a number far beyond the range of an `Int`, which is why the station
uses a `BigInt`.

## Checking a code

To check a code, move its first four characters to the end, turn the result into a number,
and take the remainder when dividing by 97. The code is valid when the remainder is 1.

```text
SR13NOVA7 -> NOVA7SR13 -> 232431107282713 -> remainder 1, valid
```

## Issuing a code

To issue a code for a hull, put `SR00` after the hull name, turn that into a number, and
subtract its remainder by 97 from 98. The result, always between 2 and 98, written with two
digits, is the check digits.

```text
NOVA7 -> NOVA7SR00 -> remainder 85 -> 98 - 85 = 13 -> SR13NOVA7
```

## What to write

1. `tidy` takes a code or a hull name as a pilot typed it, and removes every space and
   makes every letter a capital.
2. `to_number` turns text into its number, or `Err(Nil)` when the text is empty or holds a
   character that is not a capital letter or a digit.
3. `check_digits` gives the two check digits of a hull name, or `Err(Nil)` when it is not
   one: when it is empty, or holds a character other than a capital letter or a digit.
4. `register` gives the code of a hull name, after tidying it, or `Err(Nil)` as
   `check_digits` does.
5. `is_valid` tells whether a code is valid, after tidying it. A code must start with `SR`,
   have a hull name of at least one character, and pass the check.
6. `printed` writes a valid code in the station's printed form: tidied, in groups of four
   characters separated by a space, the last group perhaps shorter.

```text
printed("sr69 atlas2024") // "SR69 ATLA S202 4"
```
