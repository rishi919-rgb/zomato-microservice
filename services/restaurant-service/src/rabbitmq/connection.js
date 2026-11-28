
const amqp = require("amqplib");

let channel;
let connection;

const QUEUE = "order_events";

const connectRabbitMQ = async () => {
  try {
    connection = await amqp.connect(
      process.env.RABBITMQ_URL
    );

    // Connection error handling
    connection.on("error", (error) => {
      console.error(
        "RabbitMQ Connection Error:",
        error.message
      );
    });

    connection.on("close", () => {
      console.log("RabbitMQ Connection Closed");
      channel = null;
    });

    channel = await connection.createChannel();

    // Channel error handling
    channel.on("error", (error) => {
      console.error(
        "RabbitMQ Channel Error:",
        error.message
      );
    });

    channel.on("close", () => {
      console.log("RabbitMQ Channel Closed");
      channel = null;
    });

    await channel.assertQueue(QUEUE, {
      durable: true
    });

    console.log(
      "Restaurant Service connected to RabbitMQ"
    );

  } catch (error) {
    console.error(
      "RabbitMQ connection failed:",
      error.message
    );

    process.exit(1);
  }
};

const getChannel = () => channel;

module.exports = {
  connectRabbitMQ,
  getChannel,
  QUEUE
};
