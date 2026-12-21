// START - learned this from CM2040 - Database, Networks & the Web
const express = require('express');
const mustacheExpress = require('mustache-express');
const mysql = require('mysql2');

const expressApp = express();
const portNumber = 3000;

// for the server to be able to inject SQL results into the HTML templates, we are using the Mustache view engine
expressApp.engine('html', mustacheExpress());
expressApp.set('view engine', 'html');

// telling the express app where to look for the html files and the js files that we have used to create the chart.js data visualisation
expressApp.set('views', __dirname + '/templates');
expressApp.use('/data-vis', express.static(__dirname + '/data-vis'));


// connection to SQL
const databaseConnect = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: 'hdb_resales'
});

databaseConnect.connect(err => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
  } else {
    console.log('Connected to MySQL database hdb_resales');
  }
});

// homepage where the questions are shown
expressApp.get('/', (req, res) => {
  res.render('index');
});
// END - learned this from CM2040 - Database, Networks & the Web/////

// since this join is repeated across my queries, I created this base join instead to avoid repeating the code
const BASE_JOIN = `
  FROM Resales r
  JOIN Flats f ON r.flat_id = f.flat_id
  JOIN Block b ON f.block_id = b.block_id
  JOIN Street s ON b.street_id = s.street_id
  JOIN Town t ON s.town_id = t.town_id
  JOIN Flat_Type ft ON f.flat_type_id = ft.flat_type_id
  JOIN Flat_Model fm ON f.flat_model_id = fm.flat_model_id
  JOIN Flat_Storey fs ON f.flat_storey_range_id = fs.flat_storey_range_id
`;

//helper function to run the SQl query and return HTTP 500 if there are any errors. If there are no errors present, then the page will be rendered with the Mustache template with the HTML table and the Chart.js data visualisation.
function renderChartPage(res, template, sql) {
  databaseConnect.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error');
    }
    res.render(template, { data: results, chartData: JSON.stringify(results) });
  });
}


/* This is my query for Question 1: What type of flat had the highest resale price increase over the years?

Therefore, here we are finding the top 6 flat types based on its number of transactions and we compute the average resale price for each year. Finally, the chart will show the lines representing the prices for each flat type over the years. */
expressApp.get('/q1-flat-type-trends', (req, res) => {
  const sql = `
    WITH top_types AS (
      SELECT ft.flat_type
      ${BASE_JOIN}
      GROUP BY ft.flat_type
      ORDER BY COUNT(*) DESC
      LIMIT 6
    )
    SELECT
      ft.flat_type,
      YEAR(r.resale_date) AS resale_year,
      AVG(r.resale_price) AS avg_resale_price
    ${BASE_JOIN}
    JOIN top_types tt ON tt.flat_type = ft.flat_type
    GROUP BY ft.flat_type, resale_year
    ORDER BY resale_year, ft.flat_type;
  `;

  renderChartPage(res, 'q1_flat_type_trends', sql);
});

/* This is my query for Question 2: Where are the most expensive resale flats in Singapore?

Therefore, here we are first grouping them by town_name and then we compute the average and max resale prices. Then we filter out the towns with very little sales using > HAVING num_resales >=50 and then we finally show the top 10 through the average resale price. */
expressApp.get('/q2-most-expensive-towns', (req, res) => {
  const sql = `
    SELECT
      t.town_name,
      COUNT(*) AS num_resales,
      AVG(r.resale_price) AS avg_resale_price,
      MAX(r.resale_price) AS max_resale_price
    ${BASE_JOIN}
    GROUP BY t.town_name
    HAVING num_resales >= 50
    ORDER BY avg_resale_price DESC
    LIMIT 10;
  `;

  renderChartPage(res, 'q2_expensive_towns', sql);
});

/* This is my query for Question 3: When do resale prices tend to peak during the year?

Therefore, here we are first grouping the month by its respective number of 1 to 12. Then we compute name for the respective months so that the labels are clearer. Then, for each month, we calculate the average resale price and the number of transactions. Finally, we order by the month_num so that the x-axis will go by Jan to Dec. */
expressApp.get('/q3-peak-months', (req, res) => {
  const sql = `
    SELECT
      MONTH(r.resale_date) AS month_num,
      DATE_FORMAT(r.resale_date, '%M') AS month_name,
      AVG(r.resale_price) AS avg_resale_price,
      COUNT(*) AS num_resales
    ${BASE_JOIN}
    GROUP BY month_num, month_name
    ORDER BY month_num;
  `;

  renderChartPage(res, 'q3_peak_months', sql);
});

/* This is my query for Question 4: How does remaining lease affect resale price across flat types and locations?

Therefore, here we are first taking the top 4 flat types based on its average and then we categorise them according to its age band of 0-10, 11-20 and so on. Then,  for each falt type, within each age band, we find its average resale price. To make sure that the average value make more sense, we filter them using HAVING num_resales >= 30. Finally, to make them appear in the logical order, we  (ORDER BY
      FIELD(age_band,'0–10','11–20','21–30','31–40','40+'),
      ft.flat_type;)  */
expressApp.get('/q4-lease-vs-price', (req, res) => {
  const sql = `
    WITH top_types AS (
      SELECT ft.flat_type
      ${BASE_JOIN}
      GROUP BY ft.flat_type
      ORDER BY COUNT(*) DESC
      LIMIT 4
    )
    SELECT
      ft.flat_type,
      CASE
        WHEN TIMESTAMPDIFF(YEAR, f.lease_commence_date, r.resale_date) <= 10 THEN '0–10'
        WHEN TIMESTAMPDIFF(YEAR, f.lease_commence_date, r.resale_date) BETWEEN 11 AND 20 THEN '11–20'
        WHEN TIMESTAMPDIFF(YEAR, f.lease_commence_date, r.resale_date) BETWEEN 21 AND 30 THEN '21–30'
        WHEN TIMESTAMPDIFF(YEAR, f.lease_commence_date, r.resale_date) BETWEEN 31 AND 40 THEN '31–40'
        ELSE '40+'
      END AS age_band,
      AVG(r.resale_price) AS avg_resale_price,
      COUNT(*) AS num_resales
    ${BASE_JOIN}
    JOIN top_types tt ON tt.flat_type = ft.flat_type
    WHERE f.lease_commence_date IS NOT NULL
    GROUP BY ft.flat_type, age_band
    HAVING num_resales >= 30
    ORDER BY
      FIELD(age_band,'0–10','11–20','21–30','31–40','40+'),
      ft.flat_type;
  `;

  renderChartPage(res, 'q4_lease_vs_price', sql);
});

/* This is my query for Question 5: Which flat models are more common and how have their trends changed over time?

Therefore, here we are first finding the top 6 flat models and through those models, we are counting the number of resales per year. Through this, we can see the trend change across the years.  */
expressApp.get('/q5-model-trends', (req, res) => {
  const sql = `
    WITH top_models AS (
      SELECT fm.flat_model
      ${BASE_JOIN}
      GROUP BY fm.flat_model
      ORDER BY COUNT(*) DESC
      LIMIT 6
    )
    SELECT
      fm.flat_model,
      YEAR(r.resale_date) AS resale_year,
      COUNT(*) AS num_resales
    ${BASE_JOIN}
    JOIN top_models tm ON tm.flat_model = fm.flat_model
    GROUP BY fm.flat_model, resale_year
    ORDER BY resale_year, fm.flat_model;
  `;

  renderChartPage(res, 'q5_model_trends', sql);
});

// to start the server
expressApp.listen(portNumber, () => {
  console.log(`App listening at http://localhost:${portNumber}`);
});
