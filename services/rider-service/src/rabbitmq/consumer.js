const {
  getChannel,
  QUEUE
} = require("./connection");

const Delivery = require("../models/Delivery");
const Rider = require("../models/Rider");

const startConsumer = () => {
  const channel = getChannel();

  if (!channel) {
    throw new Error(
      "RabbitMQ channel is not ready"
    );
  }

  channel.consume(
    QUEUE,
    async (message) => {
      if (!message) {
        return;
      }

      try {
        const event = JSON.parse(
          message.content.toString()
        );

        if (event.type === "order.created") {
          const existing = await Delivery.findOne({
            orderId: event.orderId
          });

          if (!existing) {
            await Delivery.create({
              orderId: event.orderId,
              restaurantId: String(event.restaurantId),
              userId: event.userId,
              deliveryAddress: event.deliveryAddress,
              status: "PENDING"
            });

            console.log(
              "Delivery created for order:",
              event.orderId
            );
          }
        }

        if (event.type === "order.cancelled") {
          const delivery = await Delivery.findOne({
            orderId: event.orderId
          });

          if (
            delivery &&
            delivery.status !== "DELIVERED" &&
            delivery.status !== "CANCELLED"
          ) {
            if (delivery.riderId) {
              await Rider.findByIdAndUpdate(
                delivery.riderId,
                { status: "AVAILABLE" }
              );
            }

            delivery.status = "CANCELLED";
            delivery.cancelledAt = new Date();
            await delivery.save();

            console.log(
              "Delivery cancelled for order:",
              event.orderId
            );
          }
        }

        channel.ack(message);
      } catch (error) {
        console.error(
          "Rider consumer error:",
          error.message
        );

        channel.nack(
          message,
          false,
          false
        );
      }
    }
  );

  console.log(
    "Rider Service listening for order events"
  );
};

module.exports = startConsumer;
