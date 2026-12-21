//the data passed from the server is retrived here and it is stored inside the HTML page as JSON.
const rowsInChart = window.getChartRows();

/*
  here, we are defining the age category and keeping in the correct order for our x-axis
*/
const labelsForAgeCategory = ["0–10", "11–20", "21–30", "31–40", "40+"];

/*
  here, we are finding the different flat types in the dataset and creating one colour per flat type.
*/
const listOfFlatType = [];
const duplicateFlatTypes = {};

for (let i = 0; i < rowsInChart.length; i++) {
  const nameOfFlatType = rowsInChart[i].flat_type;

  if (!duplicateFlatTypes[nameOfFlatType]) 
    {
        duplicateFlatTypes[nameOfFlatType] = true;
        listOfFlatType.push(nameOfFlatType);
    }
}

/*
  to easily retrieve the average prices of the flats, we are creating a look up table for it here
*/
const lookUpTheAvgPrice = {};

for (let i = 0; i < listOfFlatType.length; i++) 
    {
        const nameOfFlatType = listOfFlatType[i];
        lookUpTheAvgPrice[nameOfFlatType] = {};
    }

for (let i = 0; i < rowsInChart.length; i++) {
  const row = rowsInChart[i];

  const nameOfFlatType = row.flat_type;
  const ageCategory = row.age_band;
  const avgPrice = Number(row.avg_resale_price);

  lookUpTheAvgPrice[nameOfFlatType][ageCategory] = avgPrice;
}

/*
  here, we are converting the look up table that we have just created into Chart.js where each of this dataset will represent one flat type.
*/
const datasetsForChart = [];

for (let i = 0; i < listOfFlatType.length; i++) {
  const nameOfFlatType = listOfFlatType[i];

  // Build price points in the same order as labelsForAgeCategory
  const pricePoints = [];

  for (let j = 0; j < labelsForAgeCategory.length; j++) 
    {
        const categoryAge = labelsForAgeCategory[j];
        let value = null;

        if (lookUpTheAvgPrice[nameOfFlatType][categoryAge] !== undefined) {
        value = lookUpTheAvgPrice[nameOfFlatType][categoryAge];
        }

        pricePoints.push(value);
  }

  datasetsForChart.push({
    label: nameOfFlatType,
    data: pricePoints
  });
}

/*
 finally, we create the grouped bar chart using Chart.js
*/
const chartCanvas = document.getElementById("chart");

const leaseVsPriceChart = new Chart(chartCanvas, {
  type: "bar",
  data: {
    labels: labelsForAgeCategory,
    datasets: datasetsForChart
  },
  options: {
    responsive: true,
    plugins: {
      tooltip: {
        callbacks: {
          label: function (context) {
            const flatType = context.dataset.label;
            const price = context.parsed.y;
            return flatType + ": " + window.formatMoney(price);
          }
        }
      }
    },
    scales: {
      y: {
        ticks: {
          callback: function (value) {
            return window.formatMoney(value);
          }
        }
      }
    }
  }
});
