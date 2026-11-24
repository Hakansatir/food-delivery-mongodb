// Creates the orders collection with $jsonSchema validation.
// Run: mongosh -u admin -p --file /schema/04_orders.js  (Git Bash: //schema/...)
// WARNING: drops the existing collection (setup script, rebuilds from scratch).

db = db.getSiblingDB("food_delivery");

// Used twice below (current status + status history), so it is defined once.
const ORDER_STATUSES = ["placed", "preparing", "on_the_way", "delivered", "cancelled"];

db.orders.drop();

db.createCollection("orders", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "restaurantId", "courierId", "items", "totalAmount", "deliveryAddress", "status", "statusHistory", "createdAt"],
      properties: {
        // References: only the _id of the other document is stored.
        userId: { bsonType: "objectId" },
        restaurantId: { bsonType: "objectId" },
        courierId: { bsonType: ["objectId", "null"]},

        items: { // snapshot of the menu at order time
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["name", "unitPrice", "quantity"],
            properties: {
              name: { bsonType: "string", minLength: 1 },
              unitPrice: { bsonType: "decimal" },
              quantity: { bsonType: "int", minimum: 1 }
            }
          }
        },
        totalAmount: { bsonType: "decimal" },

        deliveryAddress: { // snapshot of the user's address at order time
          bsonType: "object",
          required: ["street", "postalCode", "city", "location"],
          properties: {
            street: { bsonType: "string", minLength: 1 },
            postalCode: { bsonType: "string", pattern: "^[0-9]{5}$" },
            city: { bsonType: "string", minLength: 1 },
            location: { // GeoJSON order: [longitude, latitude]
              bsonType: "object",
              required: ["type", "coordinates"],
              properties: {
                type: { enum: ["Point"] },
                coordinates: {
                  bsonType: "array",
                  minItems: 2,
                  maxItems: 2,
                  items: { bsonType: "double", minimum: -180, maximum: 180 }
                }
              }
            }
          }
        },

        status: { enum: ORDER_STATUSES }, // current status, duplicated for fast filtering
        statusHistory: {
          bsonType: "array",
          minItems: 1,
          maxItems: ORDER_STATUSES.length,
          items: {
            bsonType: "object",
            required: ["status", "at"],
            properties: {
              status: { enum: ORDER_STATUSES },
              at: { bsonType: "date" }
            }
          }
        },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

print("orders collection created with schema validation");
