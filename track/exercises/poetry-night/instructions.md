# Poetry Night

On the first Friday of every month, the Lantern Café pushes its tables to
the walls for poetry night. Anyone may read. Wren, who runs the evening,
likes to say a few words after each poem about the poem itself: how long
it was, which words the poet loved, how it rhymed. She would rather not
count on her fingers in front of everyone, so she has asked you for a
program, in `src/poem.cheby`.

A poem is a string. Its lines are separated by line breaks, and its
stanzas by one or more blank lines. A blank line is one with nothing but
whitespace on it.

## Words

Wren has her own idea of a word. Split the text at whitespace. From both
ends of each piece, strip these punctuation marks, as many as there are:

```text
.  ,  ;  :  !  ?  "  (  )  -
```

Then write what is left in lower case. A piece with nothing left is not a
word. Marks inside a word stay, so `well-worn` and `fisher's` are words.

Write `words`, which returns the words of a text in order, and
`word_count`, which returns how many there are.

```cheby
let text = "Hush -- \"Who's there?\" (the wind.)"
assert poem::words(text) == ["hush", "who's", "there", "the", "wind"]
assert poem::word_count("The tide comes in, the tide runs low.") == 8
```

## Vocabulary

Write `vocabulary`, which returns how many different words the text
has.

```cheby
assert poem::vocabulary("The tide comes in, the tide runs low.") == 6
```

## Favourite words

Write `favourites`, which returns the most frequent words of a text, each
with how often it occurs. It returns at most the given number of words,
the most frequent first. Words that occur equally often go in
alphabetical order.

```cheby
let text = "the tide comes in, the tide runs low"
assert poem::favourites(text, 3) == [("the", 2), ("tide", 2), ("comes", 1)]
```

## The longest line

Write `longest_line`, which returns the line with the most characters,
counting characters as a reader sees them and leaving out the whitespace
at the ends of the line. It returns the line without that whitespace.
Of several longest lines it returns the first. When every line is blank,
or the text has no lines, there is no longest line and it returns `None`.

```cheby
assert poem::longest_line("Hush.\n  The tide comes in.  \nLow.") == Some("The tide comes in.")
assert poem::longest_line("\n  \n") == None
```

## Stanzas

Write `stanzas`, which returns the stanzas of a poem, each as the list of
its lines, in order. Blank lines separate stanzas and belong to none, and
blank lines at the start or the end of the poem make no empty stanza.

```cheby
let text = "One line\nand two\n\n\nThree\n"
assert poem::stanzas(text) == [["One line", "and two"], ["Three"]]
```

## Rhymes

Wren's rule for rhymes is rough, but it is hers: two lines **rhyme** when
their last words end in the same two letters. A last word of one letter is
its own ending, so `a` rhymes only with `a`. A line without words rhymes
with nothing. Write `rhymes`.

```cheby
assert poem::rhymes("the lanterns glow,", "the tide runs low.")
assert !poem::rhymes("on the mast", "the tide runs low")
```

## The rhyme scheme

The **rhyme scheme** of a stanza gives each line a capital letter. The
first line gets `A`. Each later line gets the letter of the first earlier
line it rhymes with, or, when it rhymes with none, the next letter that has
not been used yet. Every line of a stanza has at least one word.

Write `rhyme_scheme`, which takes the lines of a stanza and returns its
rhyme scheme as a string.

```cheby
let stanza = [
  "the lanterns glow,",
  "a gull on the mast,",
  "the tide runs low.",
  "the night comes fast.",
]
assert poem::rhyme_scheme(stanza) == "ABAB"
```
