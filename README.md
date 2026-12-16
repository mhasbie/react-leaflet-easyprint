# react-leaflet-easyprint

[![version](https://img.shields.io/npm/v/react-leaflet-easyprint.svg?style=plastic)](http://npm.im/react-leaflet-easyprint)
[![react-leaflet compatibility](https://img.shields.io/npm/dependency-version/react-leaflet-easyprint/peer/react-leaflet.svg?style=plastic)](https://github.com/mhasbie/react-leaflet-easyprint)
[![issues](https://img.shields.io/github/issues/mhasbie/react-leaflet-easyprint.svg?style=plastic)](https://github.com/mhasbie/react-leaflet-easyprint/issues)
[![downloads](https://img.shields.io/npm/dt/react-leaflet-easyprint.svg?style=plastic)](http://npm-stat.com/charts.html?package=react-leaflet-easyprint&from=2018-01-01)
[![MIT License](https://img.shields.io/npm/l/react-leaflet-easyprint.svg?style=plastic)](http://opensource.org/licenses/MIT)

React wrapper of [leaflet-easyPrint](https://github.com/rowanwins/leaflet-easyPrint) for [react-leaflet](https://github.com/PaulLeCam/react-leaflet).

A simple [leaflet](http://www.leafletjs.com) plugin which adds an icon to print or export a map.

Compatible with React-Leaflet v4 and v5. React 18 and 19 are supported.

*Tested with React 18.3.1 / 19.2.3, Leaflet 1.9.4, React-Leaflet 4.2.1, React-Leaflet 5.0.0*


## Demos

| Version	| Demo	|
| ---		| ---	|
| `react-leaflet@5.x`	| [GitHub Pages](https://mhasbie.github.io/react-leaflet-easyprint/), [`CodePen`](https://codepen.io/m_hasbie/pen/KwmLBej), [`example/react-leaflet-v5.html`](./example/react-leaflet-v5.html) |
| `react-leaflet@2.x`	| [`CodePen`](https://codepen.io/m_hasbie/full/RvpXBN) |
| `react-leaflet@1.9.1`	| [`CodePen`](https://codepen.io/m_hasbie/full/BMWXxz) |


## Installation

### Install via NPM

```bash
npm install react-leaflet-easyprint --save
```

The `leaflet-easyprint` plugin (including its styles) is bundled into this package, so there is nothing extra to install or import.

There is no UMD/global build. For browser use without a bundler, load the ESM bundle via an import map or an `+esm` CDN URL, as in the [standalone react-leaflet v5 example](./example/react-leaflet-v5.html).

## Testing

Unit tests run with Vitest and React Testing Library. Run the unit tests with `npm run test:unit`, or run the unit and browser tests with `npm run test:all`. The Playwright suite uses Chromium; install it locally with `npx playwright install chromium`.

Run `npm run build:demo` to regenerate the bundle served by GitHub Pages after changing the demo source.

## Usage example for `react-leaflet` **v4 and v5**

```javascript
import { useRef } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import PrintControl from 'react-leaflet-easyprint';

function Example() {
  const printControlRef = useRef(null);

  return (
    <MapContainer center={[2.938926, 101.483459]} zoom={12}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
      />

      <PrintControl ref={printControlRef} position="topleft" sizeModes={['Current', 'A4Portrait', 'A4Landscape']} hideControlContainer={false} />
      <PrintControl position="topleft" sizeModes={['Current', 'A4Portrait', 'A4Landscape']} hideControlContainer={false} title="Export as PNG" exportOnly />
    </MapContainer>
  );
}
```

### Options

Any props passed to PrintControl are passed down to leaflet-easyPrint.

Refer [leaflet-easyPrint options](https://github.com/rowanwins/leaflet-easyPrint#options) for a complete list of options supported.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| title | string | 'Print map' | Sets the text which appears as the tooltip of the print/export button |
| position | string | 'topleft' | Positions the print button |
| sizeModes | array | `['Current']` | Options available include `Current`, `A4Portrait`, `A4Landscape` or a custom size object |
| defaultSizeTitles | object | `{Current: 'Current Size', A4Landscape: 'A4 Landscape', A4Portrait: 'A4 Portrait'}` | Button tooltips for the default page sizes |
| exportOnly | Boolean | `false` | If set to `true` the map is exported to a png file |
| tileLayer | Object | `null` | A tile layer that you can wait for to draw (helpful when resizing) |
| tileWait | Integer | 500 | How long to wait for the tiles to draw (helpful when resizing) |
| filename | string | 'map' | Name of the file if export only option set to true |
| hidden | Boolean | false | Set to true if you don't want to display the toolbar. Instead you can create your own buttons or fire print events programmatically. You still need to add the control to the map. |
| hideControlContainer | Boolean | true | Hides the leaflet controls like the zoom buttons and the attribution on the print out |
| hideClasses | array | `[]` | Hides classes on the print out |
| customWindowTitle | string | Defaults to title of map window | A title for the print window which will get added the printed paper |
| spinnerBgColor | string | '#0DC5C1' | A valid css colour for the spinner background color |
| customSpinnerClass | string | 'epLoader' | A class for a custom css spinner to use while waiting for the print |

### Methods / Using programmatically

Use a React ref to call `printMap(size, filename)` programmatically. The `size` argument is required and accepts `'Current'`, `'CurrentSize'`, or `'Current page'`, `'A4Portrait'`, `'A4Landscape'` (or their already-normalized `'A4Portrait page'` / `'A4Landscape page'` forms), or the `className` of a custom size, and is translated to the size names leaflet-easyPrint registers internally. Refer to the [leaflet-easyPrint documentation](https://github.com/rowanwins/leaflet-easyPrint#methods--using-programmatically) for parameters accepted by its `printMap()`.

The underlying leaflet-easyPrint control instance is also available as `ref.current.leafletElement`. Calling `leafletElement.printMap(...)` directly bypasses the translation above, so it requires the upstream spellings (`'CurrentSize'`, `'A4Portrait page'`, `'A4Landscape page'`, or a custom size's `className`).


#### Example

```javascript

...

<button onClick={() => printControlRef.current?.printMap('Current', 'MyFileName')} >Print Map at Current Size</button>
<button onClick={() => printControlRef.current?.printMap('A4Portrait', 'MyFileName')} >Print Map</button>

...

```

## Events

| Event | Data | Description |
| --- | --- | --- |
| onEasyPrintStart | `{ event }` | Fired when a print/export starts (`easyPrint-start`) |
| onEasyPrintFinished | - | Fired when a print/export finishes (`easyPrint-finished`) |

# Credits
Credits goes to [rowanwins](https://github.com/rowanwins) and all the [contributors](https://github.com/rowanwins/leaflet-easyPrint/graphs/contributors) for the original work.

# License

MIT License
