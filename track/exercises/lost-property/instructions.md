# Lost Property

At Willowmere station, the lost-property office is a small room full of
umbrellas, odd gloves and one very confused tortoise. Every item gets a
numbered tag when it is handed in. Sometimes the finder also knows who it
belongs to, and sometimes not.

The stub declares an `Item` record: its `tag`, `what` it is, its
`colour` and its `owner`, which is an `Option<String>`. Help the clerk,
Mr Penhallow, find things.

## 1. Look up a tag

Write `find_item`, which returns the item with the given tag, or `None`
when there is none.

## 2. Whose is it?

Write `owner_of`, which returns the owner of the item with the given tag.
The answer is `None` both when there is no such item and when its owner is
unknown.

## 3. Labels

Every shelf has labels. Write `label`, which returns an item's label:

```text
red umbrella, owner Ada
green glove, owner unknown
```

## 4. The first of its kind

Write `first_tag_of`, which returns the tag of the first item that is a
given kind of thing, such as `"umbrella"`, or `None` when there is no
such item.

## 5. The owners we know

At the end of each month, Mr Penhallow writes to every known owner. Write
`known_owners`, which returns the owners of all items whose owner is
known, in the order of the items.

## 6. Claims

Travellers come to the window to claim their things. Some still have the
ticket with the tag number, and some have lost it, so the ticket is an
`Option<Int>`. Write `claim`:

- With a ticket whose tag is on the shelf, the claim gets that item.
- Otherwise, the claim gets the first item of the kind the traveller
  describes, such as `"umbrella"`.
- If neither the ticket nor the description finds an item, the claim gets
  nothing.
