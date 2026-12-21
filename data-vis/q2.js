//the data passed from the server is retrived here and it is stored inside the HTML page as JSON.
const rowsInChart = window.getChartRows();

//then the name of the towns are taken to be the labels of x-axis.
const namesOfTown = rowsInChart.map(
    function(row){
        return row.town_name;
    }
);

//here, we are extracting the average resale prices for each town and then we can use it for the height of the bars in the graph
const averagePricesOfResale = rowsInChart.map(
    function(row){
        return Number(row.avg_resale_price);
    }
);

//then we get the element of the canvas to draw the chart
const canvasOfChart = document.getElementById("chart");

// //finally, using Chart.js, the bar chart is drawn
const priceChartOfTown = new Chart(canvasOfChart, {
  type: "bar",
  data: {
    labels: namesOfTown,
    datasets: [
      {
        label: "Average resale price ($)",
        data: averagePricesOfResale
      }
    ]
  },
  options: {
    responsive: true,

    /*
      the tooltip will have the currency when we hover over the bars
    */
    plugins: {
      tooltip: {
        callbacks: {
          label: function (context) {
            return window.formatMoney(context.parsed.y);
          }
        }
      }
    },

    /*
      y-axis labels will be formatted with the currency
    */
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