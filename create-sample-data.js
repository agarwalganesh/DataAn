const xlsx = require('./server/node_modules/xlsx');
const path = require('path');




const generateExcel = () => {
  const regions = ['East', 'West', 'Central', 'South'];
  const reps = ['Jones', 'Kivell', 'Jardine', 'Gill', 'Sorvino', 'Andrews', 'Howard', 'Morgan', 'Thompson', 'Parent', 'Smith'];
  const items = ['Pencil', 'Binder', 'Pen', 'Desk', 'Pen Set', 'Laptop', 'Monitor', 'Calculator'];
  const costs = {
    'Pencil': 1.99,
    'Binder': 8.99,
    'Pen': 4.99,
    'Desk': 125.00,
    'Pen Set': 15.99,
    'Laptop': 899.00,
    'Monitor': 199.00,
    'Calculator': 24.99
  };

  const data = [];
  let currentDate = new Date('2026-01-01');

  // Loop to generate exactly 100 rows of realistic sales transactions
  for (let i = 1; i <= 100; i++) {
    const region = regions[Math.floor(Math.random() * regions.length)];
    const rep = reps[Math.floor(Math.random() * reps.length)];
    const item = items[Math.floor(Math.random() * items.length)];
    const units = Math.floor(Math.random() * 95) + 5; // 5 to 100 units
    const unitCost = costs[item];
    const sales = Math.round(units * unitCost * 100) / 100;
    // Assume 30% profit margin
    const profit = Math.round(sales * 0.3 * 100) / 100;

    // Increment date by 3 to 7 days
    currentDate.setDate(currentDate.getDate() + Math.floor(Math.random() * 5) + 3);
    const dateStr = currentDate.toISOString().split('T')[0];

    data.push({
      Date: dateStr,
      Region: region,
      Representative: rep,
      Item: item,
      Units: units,
      'Unit Cost': unitCost,
      Sales: sales,
      Profit: profit
    });
  }

  const worksheet = xlsx.utils.json_to_sheet(data);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, 'Sales Data');

  const outputPath = path.join(__dirname, 'sample-data.xlsx');
  xlsx.writeFile(workbook, outputPath);
  console.log(`Successfully generated sample-data.xlsx with ${data.length} rows at: ${outputPath}`);
};

generateExcel();
