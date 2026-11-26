const neo4j = require("neo4j-driver");
const { getDatabaseHost } = require("./getHost");
require("dotenv").config();

const host = getDatabaseHost();
const defaultUri = `bolt://${host}:7687`;
const uri = process.env.NEO4J_URI && !process.env.NEO4J_URI.includes("127.0.0.1") 
  ? process.env.NEO4J_URI 
  : defaultUri;

const user = process.env.NEO4J_USERNAME || "neo4j";
const password = process.env.NEO4J_PASSWORD || "keerthi@2007";
const database = process.env.NEO4J_DATABASE || "neo4j";

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

const getSession = () => driver.session({ database });

const closeDriver = async () => {
  await driver.close();
};

module.exports = {
  driver,
  getSession,
  closeDriver,
  database,
  uri
};
