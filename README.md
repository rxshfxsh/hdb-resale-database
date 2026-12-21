# Singapore HDB resale prices

**CM3010 · Databases and Advanced Data Techniques · Midterm project**

How have Singapore's public housing resale prices changed, and how much does the answer depend on the type of flat sold? This web app explores 219,442 HDB resale records from January 2017 through November 2025 using MySQL, Express, Mustache and Chart.js.

In the included CSV, the average sale price rose from **S$427,507** in January 2017 to **S$658,471** in November 2025. Those months include different mixes of flats. Start with the flat type chart to compare annual averages within each category.

[Read the full project report (PDF)](docs/report.pdf) · [View the analysis screenshots](#analysis-screenshots)

## Explore the five questions

| View | What the SQL query measures |
| --- | --- |
| [Flat types](http://localhost:3000/q1-flat-type-trends) | Annual average price for the six most frequently sold flat types |
| [Towns](http://localhost:3000/q2-most-expensive-towns) | Ten towns with the highest average price among towns with at least 50 sales |
| [Peak months](http://localhost:3000/q3-peak-months) | Average price and total sales by calendar month across all years |
| [Lease age](http://localhost:3000/q4-lease-vs-price) | Average price by years since lease commencement for the four most common flat types, with at least 30 sales per group |
| [Flat models](http://localhost:3000/q5-model-trends) | Annual transaction counts for the six most frequently sold models |

The snapshot ends in November, so December has one fewer year of observations. Compare 2025 sales volumes with that in mind.

## Analysis screenshots

### 1. Average resale price by flat type and year

![Average resale price by flat type and year](docs/screenshots/flat-types.png)

### 2. Towns with the highest average resale prices

![Towns with the highest average resale prices](docs/screenshots/towns.png)

### 3. Average resale price by calendar month

![Average resale price by calendar month](docs/screenshots/months.png)

### 4. Average resale price by lease age and flat type

![Average resale price by lease age and flat type](docs/screenshots/lease-age.png)

### 5. Annual sales by flat model

![Annual sales by flat model](docs/screenshots/models.png)

## Run locally

Use Node.js 22 or 24 with npm, a running MySQL 8 server and the MySQL command-line client. Run the commands from the project root. Charts load Chart.js from a CDN and require internet access.

### 1. Install dependencies

```sh
npm ci
```

### 2. Import the data

Use a fresh local database. The first command stops if `hdb_resales` already exists. **Do not continue if it fails.** The table scripts drop and recreate project tables, and running the ingestion script twice can duplicate records.

```sh
mysql -u root -p < setup-database.sql &&
mysql -u root -p < create-tables.sql &&
mysql --local-infile=1 -u root -p < load-dnorm-data.sql &&
mysql -u root -p < ingest-data.sql
```

If MySQL refuses the local CSV import, check the server setting with `SHOW GLOBAL VARIABLES LIKE 'local_infile';`. On a trusted local development server, an administrator can run `SET GLOBAL local_infile = ON;` for the import. Restore the previous setting afterwards. If only the CSV import failed, resume at the third command.

Check the imported row counts. Both should be 219,442.

```sh
mysql -u root -p hdb_resales -e 'SELECT COUNT(*) AS source_rows FROM denormalised; SELECT COUNT(*) AS sales FROM Resales;'
```

### 3. Start the server

Create a local file called `.env` in the project root. Enter your MySQL credentials and keep the file out of Git. A local account with SELECT access to `hdb_resales` is sufficient for the app.

```dotenv
DB_HOST=localhost
DB_USER=root
DB_PASSWORD="replace with your local MySQL password"
```

```sh
node --env-file=.env server.js
```

Open [localhost:3000](http://localhost:3000) and select a question to see its table and chart.

## Database design

`load-dnorm-data.sql` loads the 11 CSV fields into a staging table called `denormalised`. Then `ingest-data.sql` separates location, flat characteristics and sale details into eight related tables.

- `Town → Street → Block` describes the location.
- `Flats` links each block to `Flat_Type`, `Flat_Model` and `Flat_Storey`, alongside floor area and lease commencement date.
- `Resales` records the sale month, price and remaining lease for a flat profile.

The source gives storey ranges and omits unit numbers. A flat profile can therefore represent multiple physical units. The database stores the first day of each sale month and January 1 of each lease commencement year as date placeholders.

`server.js` runs the SQL queries and passes results to the Mustache pages in `templates/`. The scripts in `data-vis/` draw the charts from the same results.

## Data attribution

Housing & Development Board, *Resale Flat Prices Based on Registration Date from Jan 2017 onwards*, via [data.gov.sg](https://data.gov.sg/), under the [Singapore Open Data Licence](https://data.gov.sg/open-data-licence). The included snapshot is in `data/hdb_resales.csv`.
