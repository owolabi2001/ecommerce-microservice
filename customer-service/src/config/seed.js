const Customer = require("../models/Customer");

const seedCustomers = async () => {
  const customers = [
    {
      name: "Owolabi Johnson",
      email: "owolabi.johnson@gmail.com",
      phone: "+2348122356498",
      address: "No 1 Cele roundabout",
    },
    {
      name: "Adekunle Willaims",
      email: "adekunle.willaims@gmail.com",
      phone: "+2348033245768",
      address: "457 Ericmore street, Amoke town, Lagos Nigeria",
    },
  ];

  await Customer.insertMany(customers);
  console.log(`[seed] Inserted ${customers.length} customer(s).`);
};

module.exports = { seedCustomers };
