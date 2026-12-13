# Changelog

All notable changes to this project will be documented in this file.

## 1.5.3 – 2026-12-13

- Raise the price arrows to align with the digits and increase their size and weight slightly.

## 1.5.2 – 2026-12-13

- Keep price changes on the same line as prices and show the amount on hover.

## 1.5.1 – 2026-12-12

- Show the first two words of the station name when `shortStationNames` is false. The tooltip keeps the full name.

## 1.5.0 – 2026-12-08

- Shorten EG On The Move to EG.
- Increase default compact font size to 17px; explicit fontSize settings remain respected.
- Brighten ordinary text and column headings while retaining price and stale-data colours.
- API and caching unchanged.

## 1.4.0 – 2026-12-08

- Normalise common retailer names in compact mode.
- Reserve postcode, distance and price widths at body font size; only station names use ellipsis.
- Restore Mi heading and place optional price changes below prices.
- API and caching unchanged.

## 1.3.0 – 2026-12-08

- Petrol and Diesel headings by default.
- Narrower Miles column, dedicated postcode width and more room for station names.
- Reduced horizontal padding; existing data handling unchanged.

## 1.2.0 – 2026-12-08

- Moved last successful fetch time into the module header, including seconds in UK local time.
- Removed the normal units and radius footer; attribution is hidden by default but remains optional and documented.
- Retained cached-data and API-limit warnings.
- No changes to API requests or fuel processing.

## 1.1.0 – 2026-12-08

- Compact display by default, short retailer names, fuel codes and configurable font size.
- Single-line cells, reduced padding and compact fetch footer.
- Individual report ages hidden by default; detailed display remains configurable.
- Retained v1.0.1 fix protecting MagicMirror internal module data.
- Node helper and fuel processing unchanged.

## 1.0.1 – 2026-12-08

- Renamed frontend fuel data property to avoid overwriting MagicMirror module metadata.

## 1.0.0 – 2026-12-08

- Initial UK postcode-based fuel price module using Cheapest Fuel API.
- E10, B7, combined and E5 display modes; price/distance sorting and configurable radius and row count.
- Station names, postcodes, straight-line distances and per-fuel reporting ages.
- Relative price colours, persistent price change indicators, optional averages, retailer exclusions and separate tables.
- Server-side requests, timeouts, retries, shared in-flight requests and persistent last-known-good cache.
- Scoped CSS, configuration documentation, MIT licence and basic unit tests.
- Live API and Raspberry Pi testing outstanding.
