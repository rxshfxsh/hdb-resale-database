USE hdb_resales;
-- I have dropped tables in the reverse order where 
-- I have dropped the facts table first followed by 
-- the dimension tables. This is because the Facts 
-- table depend on the dimension tables.

-- Resales table depends on the Flats table, so we 
-- DROP that first
DROP TABLE IF EXISTS Resales;

-- in the same way, Flats table depends on the 
-- Block/Flat_Type/Flat_Model/Flat_Storey tables, 
-- hence, we drop this first
DROP TABLE IF EXISTS Flats;

-- these are the tables referenced by the Flats table
DROP TABLE IF EXISTS Flat_Storey;
DROP TABLE IF EXISTS Flat_Model;
DROP TABLE IF EXISTS Flat_Type;

-- Block depends on Street, Street depends on Town
DROP TABLE IF EXISTS Block;
DROP TABLE IF EXISTS Street;
DROP TABLE IF EXISTS Town;

-- here, we are CREATING the tables in the 
-- reverse order from DROPPING the tables 
-- where we are creating the DIMENSION tables 
-- followed by the FACTS tables.

-- the names of the towns are unique hence 
-- we are using UNIQUE so that we dont store the
-- same town name again
CREATE TABLE Town (
  town_id INT PRIMARY KEY AUTO_INCREMENT,
  town_name VARCHAR(50) NOT NULL UNIQUE
);

-- Street belongs to only one Town, where there are 
-- many streets in a town
CREATE TABLE Street (
  street_id INT PRIMARY KEY AUTO_INCREMENT,
  street_name VARCHAR(64) NOT NULL,
  town_id INT NOT NULL,
  FOREIGN KEY (town_id) REFERENCES Town(town_id)
);

-- Block belongs to only one Street, where there are 
-- many Blocks in a Street
CREATE TABLE Block (
  block_id INT PRIMARY KEY AUTO_INCREMENT,
  block_value VARCHAR(10) NOT NULL,
  street_id INT NOT NULL,
  FOREIGN KEY (street_id) REFERENCES Street(street_id)
);

-- these table store info about the flats such as
-- the type of flats, its model and the range of storey 
--  in it
CREATE TABLE Flat_Type (
  flat_type_id INT PRIMARY KEY AUTO_INCREMENT,
  flat_type VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE Flat_Model (
  flat_model_id INT PRIMARY KEY AUTO_INCREMENT,
  flat_model VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE Flat_Storey (
  flat_storey_range_id INT PRIMARY KEY AUTO_INCREMENT,
  storey_range VARCHAR(20) NOT NULL UNIQUE
);

-- This is the main table where it finally
-- links tgt all the details regards the flats through 
-- the foreign key to reference to the other tables
CREATE TABLE Flats (
  flat_id INT PRIMARY KEY AUTO_INCREMENT,
  block_id INT NOT NULL,
  flat_type_id INT NOT NULL,
  flat_model_id INT NOT NULL,
  flat_storey_range_id INT NOT NULL,
  flat_area FLOAT,
  lease_commence_date DATE,
  FOREIGN KEY (block_id) REFERENCES Block(block_id),
  FOREIGN KEY (flat_type_id) REFERENCES Flat_Type(flat_type_id),
  FOREIGN KEY (flat_model_id) REFERENCES Flat_Model(flat_model_id),
  FOREIGN KEY (flat_storey_range_id) REFERENCES Flat_Storey(flat_storey_range_id)

);

-- this table stores the details regarding the 
-- transactions for the resale flat sold
CREATE TABLE Resales (
  resale_id INT PRIMARY KEY AUTO_INCREMENT,
  flat_id INT NOT NULL,
  resale_date DATE,
  resale_price INT,
  remaining_lease VARCHAR(50),
  FOREIGN KEY (flat_id) REFERENCES Flats(flat_id)
);