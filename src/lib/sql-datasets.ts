export const datasets: Record<string, string[]> = {
  basic: [
    `CREATE TABLE customers (
      customer_id INTEGER,
      customer_name TEXT,
      city TEXT,
      country TEXT,
      contact_name TEXT
    );`,
    `INSERT INTO customers VALUES (1, 'John', 'New York', 'USA', 'John Contact');`,
    `INSERT INTO customers VALUES (2, 'Alice', 'London', 'UK', NULL);`,
    `INSERT INTO customers VALUES (3, 'Bob', 'Paris', 'France', 'Bob Contact');`,
    `INSERT INTO customers VALUES (4, 'Maria', 'London', 'UK', NULL);`,

    `CREATE TABLE orders (
      order_id INTEGER,
      customer_id INTEGER,
      order_date TEXT,
      employee_id INTEGER
    );`,
    `INSERT INTO orders VALUES (1, 1, '2023-01-15', 1);`,
    `INSERT INTO orders VALUES (2, 2, '2023-02-20', 2);`,
    `INSERT INTO orders VALUES (3, 3, '2023-03-10', 3);`,
    `INSERT INTO orders VALUES (4, 4, '2023-04-05', 4);`,

    `CREATE TABLE products (
      product_id INTEGER,
      product_name TEXT,
      price REAL,
      category_id INTEGER
    );`,
    `INSERT INTO products VALUES (1, 'Laptop', 1200.00, 1);`,
    `INSERT INTO products VALUES (2, 'Mouse', 25.00, 2);`,
    `INSERT INTO products VALUES (3, 'Monitor', 350.00, 1);`,
    `INSERT INTO products VALUES (4, 'Keyboard', 75.00, 2);`,

    `CREATE TABLE employees (
      employee_id INTEGER,
      employee_name TEXT,
      salary REAL,
      department_id INTEGER,
      manager_id INTEGER
    );`,
    `INSERT INTO employees VALUES (1, 'John Smith', 50000, 1, NULL);`,
    `INSERT INTO employees VALUES (2, 'Jane Doe', 45000, 2, 1);`,
    `INSERT INTO employees VALUES (3, 'Bob Wilson', 55000, 1, NULL);`,
    `INSERT INTO employees VALUES (4, 'Alice Johnson', 40000, 2, 2);`,

    `CREATE TABLE departments (
      department_id INTEGER,
      department_name TEXT
    );`,
    `INSERT INTO departments VALUES (1, 'Sales');`,
    `INSERT INTO departments VALUES (2, 'IT');`,

    `CREATE TABLE categories (
      category_id INTEGER,
      category_name TEXT
    );`,
    `INSERT INTO categories VALUES (1, 'Electronics');`,
    `INSERT INTO categories VALUES (2, 'Accessories');`,

    `CREATE TABLE order_details (
      order_id INTEGER,
      product_id INTEGER,
      quantity INTEGER
    );`,
    `INSERT INTO order_details VALUES (1, 1, 1);`,
    `INSERT INTO order_details VALUES (1, 2, 2);`,
    `INSERT INTO order_details VALUES (2, 3, 1);`,
    `INSERT INTO order_details VALUES (3, 1, 3);`,
    `INSERT INTO order_details VALUES (4, 4, 1);`
  ],

  grouping: [

    // ================= CUSTOMERS =================
    `CREATE TABLE customers (
  customer_id INTEGER,
  customer_name TEXT,
  city TEXT,
  country TEXT,
  contact_name TEXT
);`,

`
INSERT INTO customers VALUES
(1,'John','New York','USA','John Contact'),
(2,'Alice','London','UK',NULL),
(3,'Bob','Paris','France','Bob Contact'),
(4,'Maria','London','UK',NULL),
(5,'David','Berlin','Germany','David Contact'),
(6,'Emma','Berlin','Germany',NULL),
(7,'Lucas','Berlin','Germany','Lucas Contact'),
(8,'Olivia','Paris','France',NULL),
(9,'Sophia','Paris','France','Sophia Contact'),
(10,'Liam','London','UK',NULL);
`,
    // ================= DEPARTMENTS =================
    `
    CREATE TABLE departments (
      department_id INTEGER,
      department_name TEXT
    );
    `,
    `
    INSERT INTO departments VALUES
    (1,'Sales'),
    (2,'IT'),
    (3,'HR');
    `,
  
    // ================= EMPLOYEES =================
    `
    CREATE TABLE employees (
      employee_id INTEGER,
      employee_name TEXT,
      salary REAL,
      department_id INTEGER,
      manager_id INTEGER
    );
    `,
    `
    INSERT INTO employees VALUES
    (1,'John Smith',50000,1,NULL),
    (2,'Jane Doe',45000,1,1),
    (3,'Bob Wilson',55000,2,NULL),
    (4,'Alice Johnson',40000,2,3),
    (5,'Michael Brown',60000,3,NULL),
    (6,'Laura Davis',38000,3,5),
    (7,'Chris Evans',75000,1,1);
    `,
  
    // ================= CATEGORIES =================
    `
    CREATE TABLE categories (
      category_id INTEGER,
      category_name TEXT
    );
    `,
    `
    INSERT INTO categories VALUES
    (1,'Electronics'),
    (2,'Accessories'),
    (3,'Home');
    `,
  
    // ================= PRODUCTS =================
    `
    CREATE TABLE products (
      product_id INTEGER,
      product_name TEXT,
      price REAL,
      category_id INTEGER
    );
    `,
    `
    INSERT INTO products VALUES
    (1,'Laptop',1200,1),
    (2,'Mouse',25,2),
    (3,'Monitor',350,1),
    (4,'Keyboard',75,2),
    (5,'Chair',150,3),
    (6,'Desk',400,3);
    `,
    // ================= ORDERS =================
    `
    CREATE TABLE orders (
      order_id INTEGER,
      customer_id INTEGER,
      order_date TEXT,
      employee_id INTEGER
    );
    `,
    `
    INSERT INTO orders VALUES
    (1,1,'2023-01-10',1),
    (2,2,'2023-01-15',2),
    (3,3,'2023-02-05',3),
    (4,4,'2023-02-20',4),
    (5,5,'2023-03-05',5),
    (6,6,'2023-03-10',6),
    (7,7,'2023-03-12',7),
    (8,1,'2023-03-18',1),
    (9,2,'2023-04-02',2),
    (10,3,'2023-04-15',3),
    (11,1,'2023-04-20',1);
    `,
  
    // ================= ORDER DETAILS =================
    `
    CREATE TABLE order_details (
      order_id INTEGER,
      product_id INTEGER,
      quantity INTEGER
    );
    `,
    `
    INSERT INTO order_details VALUES
    (1,1,2),
    (1,2,3),
    (2,3,1),
    (3,1,4),
    (4,4,2),
    (5,5,1),
    (6,2,5),
    (7,6,2),
    (8,3,2),
    (9,4,1),
    (10,5,3),
    (11,1,1);
    `,
  ],
  mysql_datatypes: [

    // ================= EMPLOYEES =================
    `
    CREATE TABLE employees (
      employee_id INTEGER,
      employee_name TEXT,
      salary REAL,
      department_id INTEGER,
      manager_id INTEGER
    );
    `,
    `
    INSERT INTO employees VALUES
    (1,'John Smith',50000.50,1,NULL),
    (2,'Jane Doe',45000.75,1,1),
    (3,'Bob Wilson',55000.10,2,NULL),
    (4,'Alice Johnson',40000.00,2,3);
    `,
  
    // ================= CUSTOMERS =================
    `
    CREATE TABLE customers (
      customer_id INTEGER,
      customer_name TEXT,
      city TEXT,
      country TEXT,
      contact_name TEXT
    );
    `,
    `
    INSERT INTO customers VALUES
    (1,'John','New York','USA','John Mark'),
    (2,'Alice','London','UK','Alice Ray'),
    (3,'Bob','Paris','France','Bob Mike'),
    (4,'Maria','Berlin','Germany','Maria Anne');
    `,
  
    // ================= PRODUCTS =================
    `
    CREATE TABLE products (
      product_id INTEGER,
      product_name TEXT,
      price REAL
    );
    `,
    `
    INSERT INTO products VALUES
    (1,'Laptop',1200.55),
    (2,'Mouse',25.49),
    (3,'Monitor',350.80),
    (4,'Keyboard',75.20);
    `,
  
    // ================= ORDERS =================
    `
    CREATE TABLE orders (
      order_id INTEGER,
      customer_id INTEGER,
      order_date TEXT
    );
    `,
    `
    INSERT INTO orders VALUES
    (1,1,'2023-01-15'),
    (2,2,'2023-02-20'),
    (3,3,'2023-03-10'),
    (4,4,'2023-04-05');
    `,
  
    // ================= ORDER DETAILS =================
    `
    CREATE TABLE order_details (
      order_id INTEGER,
      product_id INTEGER,
      quantity INTEGER
    );
    `,
    `
    INSERT INTO order_details VALUES
    (1,1,2),
    (1,2,3),
    (2,3,1),
    (3,1,5),
    (4,4,1);
    `
  ],
  table_constraints: [

    // ================= CUSTOMERS =================
    `
    CREATE TABLE customers (
      customer_id INTEGER,
      customer_name TEXT,
      city TEXT,
      country TEXT,
      contact_name TEXT
    );
    `,
  
    // ================= CATEGORIES =================
    `
    CREATE TABLE categories (
      category_id INTEGER,
      category_name TEXT
    );
    `,
  
    // ================= DEPARTMENTS =================
    `
    CREATE TABLE departments (
      department_id INTEGER,
      department_name TEXT
    );
    `,
  
    // ================= EMPLOYEES =================
    `
    CREATE TABLE employees (
      employee_id INTEGER,
      employee_name TEXT,
      salary REAL,
      department_id INTEGER,
      manager_id INTEGER
    );
    `,
  
    // ================= PRODUCTS =================
    `
    CREATE TABLE products (
      product_id INTEGER,
      product_name TEXT,
      price REAL,
      category_id INTEGER
    );
    `,
  
    // ================= ORDERS =================
    `
    CREATE TABLE orders (
      order_id INTEGER,
      customer_id INTEGER,
      order_date TEXT,
      employee_id INTEGER
    );
    `,
  
    // ================= ORDER DETAILS =================
    `
    CREATE TABLE order_details (
      order_id INTEGER,
      product_id INTEGER,
      quantity INTEGER
    );
    `
  ],
  operators: [

    // ================= CUSTOMERS =================
    `
    CREATE TABLE customers (
      customer_id INTEGER,
      customer_name TEXT,
      city TEXT,
      country TEXT
    );
    `,
    `
    INSERT INTO customers VALUES
    (1,'Alice','Mumbai','India'),
    (2,'Bob','Berlin','Germany'),
    (3,'Anita','London','UK'),
    (4,'Arjun','Mumbai','India'),
    (5,'Michael','New York','USA'),
    (6,'Sophia','Berlin','Germany'),
    (7,'Daniel','Paris','France'),
    (8,'Sandra','London','UK'),
    (9,'Andrew','Toronto','Canada'),
    (10,'Emma','Sydney','Australia'),
    (11,'Ryan','Dublin','Ireland'),
    (12,'Nina','Madrid','Spain'),
    (13,'Karan','Delhi','India'),
    (14,'Tanvi','Mumbai','India'),
    (15,'Julian','Berlin','Germany');
    `,
  
    // ================= DEPARTMENTS =================
    `
    CREATE TABLE departments (
      department_id INTEGER,
      department_name TEXT
    );
    `,
    `
    INSERT INTO departments VALUES
    (1,'Sales'),
    (2,'IT'),
    (3,'HR'),
    (4,'Finance');
    `,
  
    // ================= EMPLOYEES =================
    `
    CREATE TABLE employees (
      employee_id INTEGER,
      employee_name TEXT,
      salary REAL,
      department_id INTEGER,
      manager_id INTEGER
    );
    `,
    `
    INSERT INTO employees VALUES
    (1,'John Smith',50000,1,NULL),
    (2,'Jane Anderson',60000,2,1),
    (3,'Robert Brown',45000,3,1),
    (4,'Ananya Rao',70000,2,2),
    (5,'Daniel Lee',30000,1,1),
    (6,'Sandra Miller',80000,4,NULL),
    (7,'Karan Verma',52000,3,3),
    (8,'Tanvi Kapoor',40000,2,2),
    (9,'Ryan Adams',55000,1,1);
    `,
  
    // ================= CATEGORIES =================
    `
    CREATE TABLE categories (
      category_id INTEGER,
      category_name TEXT
    );
    `,
    `
    INSERT INTO categories VALUES
    (1,'Electronics'),
    (2,'Accessories'),
    (3,'Home'),
    (4,'Clothing');
    `,
  
    // ================= PRODUCTS =================
    `
    CREATE TABLE products (
      product_id INTEGER,
      product_name TEXT,
      price REAL,
      category_id INTEGER
    );
    `,
    `
    INSERT INTO products VALUES
    (1,'Laptop Pro',1200,1),
    (2,'Wireless Mouse',50,2),
    (3,'Gaming Monitor',300,1),
    (4,'Office Chair',150,3),
    (5,'Bluetooth Speaker',250,1),
    (6,'USB Cable',20,2),
    (7,'Winter Jacket',90,4),
    (8,'Smartphone',800,1),
    (9,'Table Lamp',70,3),
    (10,'Printer',200,1);
    `,
  
    // ================= ORDERS =================
    `
    CREATE TABLE orders (
      order_id INTEGER,
      customer_id INTEGER,
      order_date TEXT,
      employee_id INTEGER
    );
    `,
    `
    INSERT INTO orders VALUES
    (1,1,'2023-01-15',1),
    (2,2,'2023-03-10',2),
    (3,3,'2023-05-22',3),
    (4,4,'2023-07-18',2),
    (5,5,'2023-10-05',4),
    (6,6,'2024-01-10',5),
    (7,7,'2024-04-19',6),
    (8,8,'2024-06-25',1),
    (9,9,'2024-08-12',2),
    (10,10,'2024-11-30',3);
    `,
  
    // ================= ORDER DETAILS =================
    `
    CREATE TABLE order_details (
      order_id INTEGER,
      product_id INTEGER,
      quantity INTEGER
    );
    `,
    `
    INSERT INTO order_details VALUES
    (1,1,2),
    (1,2,3),
    (2,3,1),
    (3,4,4),
    (4,5,2),
    (5,6,5),
    (6,7,3),
    (7,8,1),
    (8,9,2),
    (9,10,4),
    (10,1,1);
    `
  ],
  command_categories: [

    // ================= CUSTOMERS =================
    `
    CREATE TABLE customers (
      customer_id INTEGER,
      customer_name TEXT,
      city TEXT,
      country TEXT
    );
    `,
    `
    INSERT INTO customers VALUES
    (1,'Alice','Mumbai','India'),
    (2,'Bob','Berlin','Germany'),
    (3,'John','New York','USA');
    `,
  
    // ================= EMPLOYEES =================
    `
    CREATE TABLE employees (
      employee_id INTEGER,
      employee_name TEXT,
      salary REAL
    );
    `,
    `
    INSERT INTO employees VALUES
    (1,'John Smith',50000),
    (2,'Jane Doe',60000),
    (3,'Robert Brown',45000),
    (5,'Daniel Lee',40000);
    `,
  
    // ================= PRODUCTS =================
    `
    CREATE TABLE products (
      product_id INTEGER,
      product_name TEXT,
      price REAL
    );
    `,
    `
    INSERT INTO products VALUES
    (1,'Laptop',1200),
    (2,'Mouse',50),
    (10,'Keyboard',100);
    `,
  
    // ================= ORDERS =================
    `
    CREATE TABLE orders (
      order_id INTEGER,
      customer_id INTEGER
    );
    `,
    `
    INSERT INTO orders VALUES
    (1,1),
    (2,2),
    (3,3);
    `,
  
    // ================= PROJECTS =================
    `
    CREATE TABLE projects (
      project_id INTEGER,
      project_name TEXT
    );
    `,
  
    // ================= TEMP TABLE =================
    `
    CREATE TABLE temporary_data (
      temp_id INTEGER
    );
    `,
  
    // ================= LOGS =================
    `
    CREATE TABLE logs (
      log_id INTEGER,
      message TEXT
    );
    `,
    `
    INSERT INTO logs VALUES
    (1,'Log A'),
    (2,'Log B');
    `
  
  ],
  subqueries: [

  // ================= CATEGORIES =================
  `
  CREATE TABLE categories (
    category_id INTEGER,
    category_name TEXT
  );
  `,
  `
  INSERT INTO categories VALUES
  (1,'Electronics'),
  (2,'Stationery'),
  (3,'Furniture');
  `,

  // ================= CUSTOMERS =================
  `
  CREATE TABLE customers (
    customer_id INTEGER,
    customer_name TEXT,
    city TEXT,
    country TEXT
  );
  `,
  `
  INSERT INTO customers VALUES
  (1,'Alice','Mumbai','India'),
  (2,'Bob','Berlin','Germany'),
  (3,'Charlie','Delhi','India'),
  (4,'David','Munich','Germany'),
  (5,'Eva','Paris','France');
  `,

  // ================= DEPARTMENTS =================
  `
  CREATE TABLE departments (
    department_id INTEGER,
    department_name TEXT,
    manager_id INTEGER
  );
  `,
  `
  INSERT INTO departments VALUES
  (1,'Sales',1),
  (2,'IT',2),
  (3,'HR',3);
  `,

  // ================= EMPLOYEES =================
  `
  CREATE TABLE employees (
    employee_id INTEGER,
    employee_name TEXT,
    salary REAL,
    department_id INTEGER,
    manager_id INTEGER,
    country TEXT
  );
  `,
  `
  INSERT INTO employees VALUES
  (1,'John',80000,1,NULL,'India'),
  (2,'Anna',90000,2,NULL,'Germany'),
  (3,'Mark',70000,3,NULL,'France'),
  (4,'Ravi',60000,1,1,'India'),
  (5,'Sven',65000,2,2,'Germany'),
  (6,'Paul',50000,3,3,'France');
  `,

  // ================= PRODUCTS =================
  `
  CREATE TABLE products (
    product_id INTEGER,
    product_name TEXT,
    price REAL,
    category_id INTEGER
  );
  `,
  `
  INSERT INTO products VALUES
  (1,'Laptop',1200,1),
  (2,'Tablet',800,1),
  (3,'Pen',20,2),
  (4,'Desk',300,3),
  (5,'Chair',150,3);
  `,

  // ================= ORDERS =================
  `
  CREATE TABLE orders (
    order_id INTEGER,
    customer_id INTEGER,
    employee_id INTEGER,
    order_date TEXT
  );
  `,
  `
  INSERT INTO orders VALUES
  (1,1,4,'2024-01-01'),
  (2,2,5,'2024-01-02'),
  (3,3,4,'2024-01-03'),
  (4,1,4,'2024-01-04'),
  (5,4,5,'2024-01-05'),
  (6,2,5,'2024-01-06');
  `,

  // ================= ORDER DETAILS =================
  `
  CREATE TABLE order_details (
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER
  );
  `,
  `
  INSERT INTO order_details VALUES
  (1,1,2),
  (1,3,5),
  (2,2,1),
  (2,4,1),
  (3,5,3),
  (4,1,1),
  (4,4,2),
  (5,3,10),
  (6,2,2),
  (6,5,1);
  `

],
joins: [

  // ================= CUSTOMERS =================
  `
  CREATE TABLE customers (
    customer_id INTEGER,
    customer_name TEXT,
    city TEXT
  );
  `,
  `
  INSERT INTO customers VALUES
  (1,'Alice','Mumbai'),
  (2,'Bob','Berlin'),
  (3,'Charlie','Delhi'),
  (4,'David','Munich');
  `,

  // ================= DEPARTMENTS =================
  `
  CREATE TABLE departments (
    department_id INTEGER,
    department_name TEXT
  );
  `,
  `
  INSERT INTO departments VALUES
  (1,'Sales'),
  (2,'IT'),
  (3,'HR'),
  (4,'Finance');
  `,

  // ================= EMPLOYEES =================
  `
  CREATE TABLE employees (
    employee_id INTEGER,
    employee_name TEXT,
    department_id INTEGER,
    manager_id INTEGER
  );
  `,
  `
  INSERT INTO employees VALUES
  (1,'John',1,NULL),
  (2,'Anna',2,NULL),
  (3,'Mark',3,NULL),
  (4,'Ravi',1,1),
  (5,'Sven',2,2),
  (6,'Paul',3,3);
  `,

  // ================= CATEGORIES =================
  `
  CREATE TABLE categories (
    category_id INTEGER,
    category_name TEXT
  );
  `,
  `
  INSERT INTO categories VALUES
  (1,'Electronics'),
  (2,'Stationery'),
  (3,'Furniture'),
  (4,'Clothing');
  `,

  // ================= PRODUCTS =================
  `
  CREATE TABLE products (
    product_id INTEGER,
    product_name TEXT,
    price REAL,
    category_id INTEGER
  );
  `,
  `
  INSERT INTO products VALUES
  (1,'Laptop',1200,1),
  (2,'Tablet',800,1),
  (3,'Pen',20,2),
  (4,'Desk',300,3);
  `,

  // ================= ORDERS =================
  `
  CREATE TABLE orders (
    order_id INTEGER,
    customer_id INTEGER,
    employee_id INTEGER,
    order_date TEXT
  );
  `,
  `
  INSERT INTO orders VALUES
  (1,1,4,'2024-01-01'),
  (2,2,5,'2024-01-02'),
  (3,1,4,'2024-01-03');
  `,

  // ================= ORDER DETAILS =================
  `
  CREATE TABLE order_details (
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER
  );
  `,
  `
  INSERT INTO order_details VALUES
  (1,1,2),
  (1,3,5),
  (2,2,1),
  (3,4,1);
  `
],
indexes: [

  // ================= CUSTOMERS =================
  `
  CREATE TABLE customers (
    customer_id INTEGER,
    customer_name TEXT,
    city TEXT,
    country TEXT,
    contact_name TEXT
  );
  `,
  `
  INSERT INTO customers VALUES
  (1,'Alice','Mumbai','India','Asha'),
  (2,'Bob','Berlin','Germany','Ben'),
  (3,'Charlie','Delhi','India','Chandra'),
  (4,'David','Munich','Germany','Dieter');
  `,

  // ================= DEPARTMENTS =================
  `
  CREATE TABLE departments (
    department_id INTEGER,
    department_name TEXT
  );
  `,
  `
  INSERT INTO departments VALUES
  (1,'Sales'),
  (2,'IT'),
  (3,'HR');
  `,

  // ================= EMPLOYEES =================
  `
  CREATE TABLE employees (
    employee_id INTEGER,
    employee_name TEXT,
    department_id INTEGER,
    salary REAL,
    manager_id INTEGER
  );
  `,
  `
  INSERT INTO employees VALUES
  (1,'John',1,50000,NULL),
  (2,'Anna',2,60000,NULL),
  (3,'Mark',3,45000,NULL),
  (4,'Ravi',1,55000,1),
  (5,'Sven',2,52000,2),
  (6,'Paul',3,48000,3);
  `,

  // ================= CATEGORIES =================
  `
  CREATE TABLE categories (
    category_id INTEGER,
    category_name TEXT
  );
  `,
  `
  INSERT INTO categories VALUES
  (1,'Electronics'),
  (2,'Stationery'),
  (3,'Furniture');
  `,

  // ================= PRODUCTS =================
  `
  CREATE TABLE products (
    product_id INTEGER,
    product_name TEXT,
    price REAL,
    category_id INTEGER
  );
  `,
  `
  INSERT INTO products VALUES
  (1,'Laptop',1200,1),
  (2,'Tablet',800,1),
  (3,'Pen',20,2),
  (4,'Desk',300,3);
  `,
  'CREATE INDEX idx_product_name ON products(product_name)',
  // ================= ORDERS =================
  `
  CREATE TABLE orders (
    order_id INTEGER,
    customer_id INTEGER,
    employee_id INTEGER,
    order_date TEXT
  );
  `,
  `
  INSERT INTO orders VALUES
  (1,1,4,'2024-01-01'),
  (2,2,5,'2024-01-02'),
  (3,1,4,'2024-02-10'),
  (4,3,6,'2024-03-15');
  `,

  // ================= ORDER DETAILS =================
  `
  CREATE TABLE order_details (
    order_id INTEGER,
    product_id INTEGER
  );
  `,
  `
  INSERT INTO order_details VALUES
  (1,1),
  (1,3),
  (2,2),
  (3,4),
  (4,1);
  `
],
views: [

  // ================= CUSTOMERS =================
  `
  CREATE TABLE customers (
    customer_id INTEGER,
    customer_name TEXT,
    city TEXT,
    country TEXT,
    contact_name TEXT
  );
  `,
  `
  INSERT INTO customers VALUES
  (1,'Alice','Mumbai','India','Asha'),
  (2,'Bob','Berlin','Germany','Ben'),
  (3,'Charlie','Delhi','India','Chandra');
  `,

  // ================= DEPARTMENTS =================
  `
  CREATE TABLE departments (
    department_id INTEGER,
    department_name TEXT,
    manager_id INTEGER
  );
  `,
  `
  INSERT INTO departments VALUES
  (1,'Sales',1),
  (2,'IT',2),
  (3,'HR',3);
  `,

  // ================= EMPLOYEES =================
  `
  CREATE TABLE employees (
    employee_id INTEGER,
    employee_name TEXT,
    salary REAL,
    department_id INTEGER,
    manager_id INTEGER
  );
  `,
  `
  INSERT INTO employees VALUES
  (1,'John',50000,1,NULL),
  (2,'Anna',60000,2,NULL),
  (3,'Mark',45000,3,NULL),
  (4,'Ravi',55000,1,1),
  (5,'Sven',52000,2,2);
  `,

  // ================= CATEGORIES =================
  `
  CREATE TABLE categories (
    category_id INTEGER,
    category_name TEXT
  );
  `,
  `
  INSERT INTO categories VALUES
  (1,'Electronics'),
  (2,'Stationery'),
  (3,'Furniture');
  `,

  // ================= PRODUCTS =================
  `
  CREATE TABLE products (
    product_id INTEGER,
    product_name TEXT,
    price REAL,
    category_id INTEGER
  );
  `,
  `
  INSERT INTO products VALUES
  (1,'Laptop',1200,1),
  (2,'Tablet',800,1),
  (3,'Pen',20,2),
  (4,'Desk',300,3);
  `,

  // ================= ORDERS =================
  `
  CREATE TABLE orders (
    order_id INTEGER,
    customer_id INTEGER,
    employee_id INTEGER,
    order_date TEXT
  );
  `,
  `
  INSERT INTO orders VALUES
  (1,1,4,'2024-01-01'),
  (2,2,5,'2024-01-02'),
  (3,1,4,'2024-02-10');
  `,

  // ================= ORDER DETAILS =================
  `
  CREATE TABLE order_details (
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER
  );
  `,
  `
  INSERT INTO order_details VALUES
  (1,1,2),
  (1,3,5),
  (2,2,1),
  (3,4,1);
  `
],
stored_procedures: [

  // ================= CUSTOMERS =================
  `
  CREATE TABLE customers (
    customer_id INTEGER,
    customer_name TEXT,
    city TEXT,
    country TEXT
  );
  `,
  `
  INSERT INTO customers VALUES
  (1,'Alice','Mumbai','India'),
  (2,'Bob','Berlin','Germany'),
  (3,'Charlie','Delhi','India');
  `,

  // ================= PRODUCTS =================
  `
  CREATE TABLE products (
    product_id INTEGER,
    product_name TEXT,
    price REAL,
    category_id INTEGER
  );
  `,
  `
  INSERT INTO products VALUES
  (1,'Laptop',1200,1),
  (2,'Tablet',800,1),
  (3,'Pen',20,2);
  `,

  // ================= ORDERS =================
  `
  CREATE TABLE orders (
    order_id INTEGER,
    customer_id INTEGER,
    employee_id INTEGER,
    order_date TEXT
  );
  `,

  `
  INSERT INTO orders VALUES
  (1,1,1,'2024-01-01'),
  (2,2,2,'2024-01-10'),
  (3,1,1,'2024-02-05');
  `,

  // ================= ORDER DETAILS =================
  `
  CREATE TABLE order_details (
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER
  );
  `,

  `
  INSERT INTO order_details VALUES
  (1,1,2),
  (1,3,5),
  (2,2,1),
  (3,1,1);
  `,

  // ================= EMPLOYEES =================
  `
  CREATE TABLE employees (
    employee_id INTEGER,
    employee_name TEXT,
    salary REAL,
    department_id INTEGER,
    manager_id INTEGER
  );
  `,

  `
  INSERT INTO employees VALUES
  (1,'John',50000,1,NULL),
  (2,'Anna',60000,2,NULL),
  (3,'Mark',45000,1,1);
  `,

  // ================= DEPARTMENTS =================
  `
  CREATE TABLE departments (
    department_id INTEGER,
    department_name TEXT
  );
  `,

  `
  INSERT INTO departments VALUES
  (1,'Sales'),
  (2,'IT');
  `
],

}