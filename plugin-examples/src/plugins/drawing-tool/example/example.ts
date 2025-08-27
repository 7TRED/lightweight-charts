import { LineSeries, createChart, ISeriesApi, IChartApi, Time } from 'lightweight-charts';
import { generateLineData } from '../../../sample-data';
import { TrendLine } from '../trend-line';

const chart = ((window as unknown as any).chart = createChart('chart', {
	autoSize: true,
}));

const lineSeries = chart.addSeries(LineSeries);
const data = generateLineData();
lineSeries.setData(data);

const container = document.createElement('div');
container.style.position = 'absolute';
container.style.top = '10px';
container.style.left = '10px';
container.style.zIndex = '1000';
chart.chartElement().appendChild(container);

const button = document.createElement('button');
button.innerText = 'Draw Line';
container.appendChild(button);

let drawing = false;
let p1: { time: Time; price: number } | null = null;

button.addEventListener('click', () => {
	drawing = !drawing;
	button.innerText = drawing ? 'Cancel Drawing' : 'Draw Line';
});

chart.subscribeClick((param: any) => {
	if (!drawing || !param.point) {
		return;
	}

	const price = lineSeries.coordinateToPrice(param.point.y);
	const time = chart.timeScale().coordinateToTime(param.point.x);

	if (!price || !time) {
		return;
	}

	if (!p1) {
		p1 = { time, price };
	} else {
		const p2 = { time, price };
		const trendLine = new TrendLine(chart, lineSeries, p1, p2);
		lineSeries.attachPrimitive(trendLine);
		p1 = null;
		drawing = false;
		button.innerText = 'Draw Line';
	}
});
