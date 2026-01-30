import jwt from "jsonwebtoken";

const isAuthenticated = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({
                message: "Please log in to access this resource",
                success: false,
            });
        }

        try {
            const decode = await jwt.verify(token, process.env.JWT_SECRET);
            if (!decode) {
                return res.status(401).json({
                    message: "Invalid token, please log in again",
                    success: false
                });
            }
            req.id = decode.userId;
            next();
        } catch (jwtError) {
            console.error('JWT verification error:', jwtError);
            return res.status(401).json({
                message: "Session expired, please log in again",
                success: false
            });
        }
    } catch (error) {
        console.error('Authentication error:', error);
        return res.status(500).json({
            message: "Internal server error during authentication",
            success: false
        });
    }
};

export default isAuthenticated;