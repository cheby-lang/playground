# Instructions

The Bank of Forever opened its doors in the year 1124 and has never closed them. Its
founder promised that every account would double in value every hundred years, and the
bank, to everyone's surprise, kept the promise. The balances are now so large that the old
`Int`-based ledger panics every morning at nine. You have been hired to rewrite it with
`BigInt`.

## 1. Read the ledger

The ledger is written by hand. Each amount, in pennies, has a space between groups of three
digits, and an overdraft has a `-` in front:

```text
12 345 678 901 234 567 890 123
-1 000
7
```

Write `read_amount`, which reads one such line into a `BigInt`. A line that is not an amount,
such as `"lots"` or an empty line, gives `Err(Nil)`.

## 2. Count the vault

Write `total`, which adds up the balances of a list of accounts. A list with no accounts holds
0 pennies.

## 3. Keep the promise

An account doubles every century. Write `after_centuries`, which gives a balance after some
centuries of waiting.

## 4. Share an inheritance

When a customer of the bank passes away, their balance is shared among their heirs. Each heir
gets the same whole number of pennies, and the pennies left over stay with the bank.

Write `share`, which gives a pair: what each heir gets, and what is left over. A share with no
heirs, or a negative number of heirs, is impossible and gives `Err(Nil)`.

```text
share(100, 3)   // Ok((33, 1))
```

## 5. Fill a wallet

The bank's cash machine is an old model whose wallet only holds an `Int`. Write `wallet`,
which gives an amount as an `Int` if it is within the limits of an `Int` on every target, from
`int::min_safe` to `int::max_safe`, and `None` otherwise.

## 6. Write the statement

Write `write_amount`, the opposite of task 1: it writes a `BigInt` with a space between
groups of three digits, counted from the right, and a `-` in front of an overdraft.

```text
write_amount(1234567)   // "1 234 567"
write_amount(-1000)     // "-1 000"
write_amount(7)         // "7"
```

Every amount that `write_amount` writes, `read_amount` must read back.
