# MMM-PetrolPrices

A [MagicMirror²](https://github.com/MagicMirrorOrg/MagicMirror) module by TouaregWarrior displaying UK fuel prices near a postcode. No API key or additional npm dependencies required. Requires Node.js 20+.

## Example

![screenshot](MMM-PetrolPrices.png)

## Installation

Extract the release into `~/MagicMirror/modules/MMM-PetrolPrices` or, once published, clone the repository:

```bash
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-PetrolPrices.git
```

## Configuration

Add to the modules array in `config/config.js`:

```js
{
    module: "MMM-PetrolPrices",
    position: "top_right",
    header: "Local Fuel Prices",
    config: {
        postcode: "DN1 1AB",
        showStationName: true,
        shortStationNames: false,
        compactMode: false,
        fuelType: "both",
        radius: 5,
        maxResults: 5,
        sortFuel: "diesel"
        }
},

```

Restart MagicMirror (e.g. `pm2 restart mm` if your process is called mm).

## Configuration

| Setting | Default | Description |
|---|---|---|
| postcode | empty | Required UK postcode |
| fuelType | both | petrol (E10), diesel (B7), both, premium (E5) |
| radius | 5 | Straight-line miles, 1–50 |
| maxResults | 5 | Rows per table, 1–100 |
| sortBy | price | price or distance |
| sortFuel | petrol | petrol or diesel, for combined table |
| updateInterval | 3600000 | Milliseconds; minimum 15 minutes |
| showStationName | true | Show forecourt name |
| showPostcode | true | Show forecourt postcode |
| showDistance | true | Show distance in miles |
| showUpdateTime | true | Show last successful fetch time (UK time, HH:MM:SS) in module header |
| enableColors | true | Highlight lowest and highest returned prices independently |
| showPriceChanges | true | Show an arrow beside each changed price. Hover over the price for the amount in pence per litre. |
| showReportAge | false | Show age of individual reported prices |
| showLocalAverage | false | Average of returned, non-excluded stations |
| excludeRetailers | [] | Case-insensitive name/brand substrings |
| separateTables | false | Independently ranked fuel tables |
| compactMode | true | Compact single-line rows |
| shortStationNames | true | `true` shortens common brands such as EG On The Move to EG. `false` shows the first two words of the station name. Hover for the full name. |
| fontSize | null | Automatic 17px compact / 20px detailed; override in pixels |
| showFuelCodes | false | Use E10/B7 instead of Petrol/Diesel |
| showAttribution | false | Show data provider credit; retain attribution elsewhere if disabled |

Prices are in pence per litre (not labelled on the display). Error and API-limit notices will remain visible. Missing prices appear as dashes. Colours and averages refer to the returned candidate set, not necessarily all stations in the radius: the provider caps each fuel query at 100. Equal minimum and maximum prices are neutral. Price changes persist until another change is observed. Distances are not driving distances.

For a more detailed layout, set `compactMode: false`, `shortStationNames: false`, `showFuelCodes: false` and `showReportAge: true`. Only station names use ellipsis in compact mode. If the region is too narrow for the fixed columns, reduce `fontSize` or hide a column to avoid overflow.

## Data and privacy

Uses [Cheapest Fuel](https://cheapestfuelnearme.co.uk/developers), based on UK government Fuel Finder data, containing public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The provider refreshes twice daily; fetching hourly does not imply hourly pump updates. The postcode and its coordinates are sent to the provider. Local cache files in `.cache/` contain postcode-based search results and are excluded from Git. Delete that folder to clear cached results. Cached data is marked on failed refreshes; no invented prices are shown.

## Updating

```bash
cd ~/MagicMirror/modules/MMM-PetrolPrices
git pull
```

Restart MagicMirror. For local checks run `npm test` (no install needed).

## Status

Initial implementation based on the published OpenAPI schema. Unit tests use synthetic data; live API and MagicMirror rendering require installation testing. Based on the MagicMirror module template by Dennis Rosenbaum; MIT licence retained.

Compact mode reserves postcode, distance and price widths at the body font size and gives the station name the remaining width. Arrows sit to the left of prices so the decimal points stay aligned.

## Support

If you find this module useful and would like to support its development, you can buy me a coffee.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

For bug reports and suggestions, use [GitHub Issues](https://github.com/TouaregWarrior/MMM-Sunsynk/issues).

## License

[MIT](LICENSE)

## Changelog

[Release history](CHANGELOG.md)
