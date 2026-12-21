window.getChartRows = function () {
//this is where the chat data is stored in the script tag
  const documentLoadingElement = document.getElementById("chart-data");

  //execution would be stopped and an error will be shown if the element cannot be found
    if(!documentLoadingElement){
        throw new Error("The Chart Data cannot be found in the HTML page.");
    }

    //here, the JSON string gets converted into a JS Object and gets returned
    return JSON.parse(documentLoadingElement.textContent);
};

//here, the numbers gets formatted into the dollar amount to be represented in the data visualisation
window.formatMoney = function (n) {
  return "$" + Math.round(Number(n)).toLocaleString();
};
