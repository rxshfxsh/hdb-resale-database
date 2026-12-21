USE hdb_resales;

-- from the denormalised form, we are now 
-- transforming the data into the normalised form

-- +++++++++++++++++++++
-- 1. Fill Town table
-- +++++++++++++++++++++
INSERT IGNORE INTO Town (town_name)
SELECT DISTINCT d.town
FROM denormalised d
WHERE d.town IS NOT NULL;

-- +++++++++++++++++++++
-- 2. Fill Street table
-- +++++++++++++++++++++
INSERT IGNORE INTO Street (street_name, town_id)
SELECT DISTINCT
    d.street_name,
    t.town_id
FROM denormalised d
JOIN Town t
  ON d.town = t.town_name
WHERE d.street_name IS NOT NULL;

-- +++++++++++++++++++++
-- 3. Fill Block table
-- +++++++++++++++++++++
INSERT IGNORE INTO Block (block_value, street_id)
SELECT DISTINCT
    d.block,
    s.street_id
FROM denormalised d
JOIN Town t
  ON d.town = t.town_name
JOIN Street s
  ON d.street_name = s.street_name
 AND s.town_id = t.town_id
WHERE d.block IS NOT NULL;

-- ++++++++++++++++++++++++
-- 4. Fill Flat_Type table
-- ++++++++++++++++++++++++
INSERT IGNORE INTO Flat_Type (flat_type)
SELECT DISTINCT d.flat_type
FROM denormalised d
WHERE d.flat_type IS NOT NULL;

-- ++++++++++++++++++++++++
-- 5. Fill Flat_Model table
-- ++++++++++++++++++++++++
INSERT IGNORE INTO Flat_Model (flat_model)
SELECT DISTINCT d.flat_model
FROM denormalised d
WHERE d.flat_model IS NOT NULL;

-- +++++++++++++++++++++++++
-- 6. Fill Flat_Storey table
-- +++++++++++++++++++++++++
INSERT IGNORE INTO Flat_Storey (storey_range)
SELECT DISTINCT d.storey_range
FROM denormalised d
WHERE d.storey_range IS NOT NULL;

-- +++++++++++++++++++++
-- 7. Fill Flats table
-- +++++++++++++++++++++
INSERT IGNORE INTO Flats (
  block_id,
  flat_type_id,
  flat_model_id,
  flat_storey_range_id,
  flat_area,
  lease_commence_date
)
SELECT DISTINCT
  b.block_id,
  ft.flat_type_id,
  fm.flat_model_id,
  fs.flat_storey_range_id,
  d.floor_area_sqm,
  -- here, we are converting the date to follow the 
  -- format of Year-Month-Date
  STR_TO_DATE(
      CONCAT(d.lease_commence_date, '-01-01'),
      '%Y-%m-%d'
  ) AS lease_commence_date 
FROM denormalised d
JOIN Town t
  ON d.town = t.town_name
JOIN Street s
  ON d.street_name = s.street_name
 AND s.town_id = t.town_id
JOIN Block b
  ON d.block = b.block_value
 AND b.street_id = s.street_id
JOIN Flat_Type ft
  ON d.flat_type = ft.flat_type
JOIN Flat_Model fm
  ON d.flat_model = fm.flat_model
JOIN Flat_Storey fs
  ON d.storey_range = fs.storey_range;

-- +++++++++++++++++++++
-- 8. Fill Resales table
-- +++++++++++++++++++++
INSERT INTO Resales (
    flat_id,
    resale_date,
    resale_price,
    remaining_lease
)
SELECT
    f.flat_id,
    STR_TO_DATE(
        CONCAT(d.month, '-01'),
        '%Y-%m-%d'
    ) AS resale_date,
    d.resale_price,
    d.remaining_lease
FROM denormalised d
JOIN Town t
  ON d.town = t.town_name
JOIN Street s
  ON d.street_name = s.street_name
 AND s.town_id = t.town_id
JOIN Block b
  ON d.block = b.block_value
 AND b.street_id = s.street_id
JOIN Flat_Type ft
  ON d.flat_type = ft.flat_type
JOIN Flat_Model fm
  ON d.flat_model = fm.flat_model
JOIN Flat_Storey fs
  ON d.storey_range = fs.storey_range
JOIN Flats f
  ON f.block_id = b.block_id
 AND f.flat_type_id = ft.flat_type_id
 AND f.flat_model_id = fm.flat_model_id
 AND f.flat_storey_range_id = fs.flat_storey_range_id
 AND f.flat_area = d.floor_area_sqm
 AND f.lease_commence_date = STR_TO_DATE(
        CONCAT(d.lease_commence_date, '-01-01'),
        '%Y-%m-%d'
    );