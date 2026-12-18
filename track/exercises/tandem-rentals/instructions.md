# Tandem Rentals

Two Wheels for Two rents bikes and tandems on the promenade of
Shellbourne-on-Sea. The owner, Rosalind, is tired of explaining prices to
tourists, so she has put a self-service kiosk by the railings. You are
writing its software.

A customer types a request: a bike number and the number of hours,
separated by a space, such as `"7 3"`. Plenty can go wrong, and the stub
declares an error type, `RentalError`, with a variant for each way:

| Variant              | Meaning                                           |
| -------------------- | ------------------------------------------------- |
| `BadRequest(String)` | the request is not two parts separated by a space |
| `NotANumber(String)` | a part of the request is not a whole number       |
| `BadHours(Int)`      | the hours are outside 1 to 8                      |
| `NoSuchBike(Int)`    | no bike has that number                           |
| `AlreadyRented(Int)` | the bike with that number is out on the promenade |

The stub also declares two records. A `Bike` has its `number`, its
`hourly_rate` in pence, and whether it is `rented`. A `Rental` is what a
successful request gives: the `bike` number, the `hours` and the `price`
in pence.

## 1. Read a number

Write `parse_number`, which reads a whole number from a part of a request.
Customers are sloppy with spaces, so ignore any around the number. When
the text is not a number, the error is `NotANumber` of the text exactly as
it was given.

## 2. Check the hours

Bikes are rented for 1 to 8 hours. Write `check_hours`, which returns the
hours when they are allowed, and `BadHours` otherwise.

## 3. Find the bike

Write `find_bike`, which returns the bike with a given number,
`NoSuchBike` when there is no such bike, and `AlreadyRented` when it is
out.

## 4. Rent a bike

Write `rent`, which handles a whole request. Split the request at its first
space. If it has none, the error is `BadRequest` of the whole request. Then
read the bike number, read the hours, check the hours and find the bike,
in that order, and stop at the first error. The price of a rental is the
bike's hourly rate times the hours.

```text
rent(bikes, "7 3")  // Ok(Rental { bike: 7, hours: 3, price: 1500 }) when bike 7 costs 500 an hour
```

## 5. Explain

The kiosk's screen shows a message for every error. Write `explain`:

| Error                   | Message                                |
| ----------------------- | -------------------------------------- |
| `BadRequest(text)`      | `"Please type a bike and hours: text"` |
| `NotANumber(text)`      | `"Not a number: text"`                 |
| `BadHours(hours)`       | `"Rentals last 1 to 8 hours, not 9"`   |
| `NoSuchBike(number)`    | `"There is no bike 12"`                |
| `AlreadyRented(number)` | `"Bike 3 is already out"`              |

Here `text`, `9`, `12` and `3` stand for the values the error carries.

## 6. Group bookings

A school class books several bikes at once, and wants all of them or none.
Write `rent_all`, which handles every request of a list and returns all the
rentals, in order, or the first error. Check each request against the
bikes as they are given: the kiosk does not mark a bike as rented.

## 7. The day's takings

At closing time, Rosalind wants two numbers. Write `day_takings`, which
takes the bikes and every request of the day, and returns the total price
of the requests that worked and the number of requests that did not.
