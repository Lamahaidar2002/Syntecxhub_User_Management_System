function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    res.set("WWW-Authenticate", 'Basic realm="User Management System"');

    if (!authHeader || !authHeader.startsWith("Basic ")) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    const encodedCredentials = authHeader.split(" ")[1];

    const decodedCredentials = Buffer.from(
        encodedCredentials, "base64"
    ).toString("utf8");

    const separator = decodedCredentials.indexOf(":");

    if (separator === -1) {
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }

    const username = decodedCredentials.slice(0, separator);
    const password = decodedCredentials.slice(separator + 1);

    if (
        !process.env.API_USERNAME ||
        !process.env.API_PASSWORD ||
        username !== process.env.API_USERNAME ||
        password !== process.env.API_PASSWORD
    ) {
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }

    res.removeHeader("WWW-Authenticate");
    next();
}
module.exports = authenticate;