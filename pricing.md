# Coffee Pricing Menu

All base prices in GBP (£). Final price = `drink × size multiplier + extras`,
converted to the chosen currency.

## Drinks (base price, medium)

| Drink      | Price (£) |
| ---------- | --------- |
| Americano  | 2.80      |
| Latte      | 3.50      |
| Cappuccino | 3.50      |
| Mocha      | 4.00      |

## Sizes

| Size   | Multiplier |
| ------ | ---------- |
| Small  | × 0.8      |
| Medium | × 1.0      |
| Large  | × 1.3      |

## Extras (flat add-on)

| Extra         | Price (£) |
| ------------- | --------- |
| Oat milk      | 0.50      |
| Almond milk   | 0.60      |
| Vanilla syrup | 0.70      |

## Currencies

Prices can be returned in any of the following. Conversion is applied after the
GBP subtotal is calculated.

| Currency | Symbol | Rate (from GBP) |
| -------- | ------ | --------------- |
| Pounds   | £      | 1.00            |
| Dollars  | $      | 1.27            |
| Euros    | €      | 1.17            |

## Worked example

> Large mocha with vanilla syrup, in euros.

- Base: £4.00 × 1.3 = **£5.20**
- Extras: £0.70
- Subtotal: **£5.90**
- Convert to EUR (× 1.17): **€6.90**
