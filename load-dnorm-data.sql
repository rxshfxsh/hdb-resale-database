USE hdb_resales;

-- dropping the staging the table, 
-- 'denormalised' if it alr exists
DROP TABLE IF EXISTS denormalised;

-- since there may be errors when the raw CSV files are 
-- loaded, I have created a staging table called
-- denormalised so that I can perform the necessary
-- transformation of data before inserting into the
-- normalised tables.

-- this table follows the CSV file exactly
CREATE TABLE denormalised (
    month VARCHAR(16),
    town VARCHAR(64),
    flat_type VARCHAR(64),
    block VARCHAR(16),
    street_name VARCHAR(128),
    storey_range VARCHAR(32),
    floor_area_sqm FLOAT,
    flat_model VARCHAR(64),
    lease_commence_date INT,
    remaining_lease VARCHAR(64),
    resale_price FLOAT
);

-- here, I am loading the raw CSV data into 
-- the staging table
LOAD DATA LOCAL INFILE './data/hdb_resales.csv'
INTO TABLE denormalised
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;