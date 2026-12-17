function checkDatabaseConnection(db) {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error("Database connection is unavailable"));
      return;
    }

    if (typeof db.getConnection === "function") {
      db.getConnection((connectionError, connection) => {
        if (connectionError) {
          reject(connectionError);
          return;
        }

        if (!connection || typeof connection.ping !== "function") {
          if (connection && typeof connection.release === "function") {
            connection.release();
          }

          reject(new Error("Database pool returned an invalid connection"));
          return;
        }

        let settled = false;

        const releaseConnection = () => {
          if (settled) return;
          settled = true;

          if (typeof connection.release === "function") {
            connection.release();
          }
        };

        try {
          connection.ping((pingError) => {
            releaseConnection();

            if (pingError) {
              reject(pingError);
              return;
            }

            resolve(true);
          });
        } catch (error) {
          releaseConnection();
          reject(error);
        }
      });
      return;
    }

    if (typeof db.ping === "function") {
      try {
        db.ping((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve(true);
        });
      } catch (error) {
        reject(error);
      }
      return;
    }

    reject(new Error("Database connection is unavailable"));
  });
}

module.exports = checkDatabaseConnection;
