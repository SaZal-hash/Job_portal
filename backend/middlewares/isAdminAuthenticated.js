import jwt from "jsonwebtoken";

const isAdminAuthenticated = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: "Please log in to access this resource",
                success: false,
            });
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        try {
            const decode = await jwt.verify(token, process.env.JWT_SECRET);
            if (!decode) {
                return res.status(401).json({
                    message: "Invalid token, please log in again",
                    success: false
                });
            }
            
            // Check if user is admin
            if (decode.role !== 'admin') {
                return res.status(403).json({
                    message: "Access denied. Admin privileges required.",
                    success: false
                });
            }
            
            req.id = decode.userId;
            req.role = decode.role;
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

export default isAdminAuthenticated; 