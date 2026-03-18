import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const ProtectedRoute = ({ requiredRole }) => {

    //wait implement later
    return <Outlet />;
};

export default ProtectedRoute;