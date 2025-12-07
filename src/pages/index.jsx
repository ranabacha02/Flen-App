import Layout from "./Layout.jsx";

import Home from "./Home";

import Explore from "./Explore";

import ProviderProfile from "./ProviderProfile";

import MyBookings from "./MyBookings";

import Favorites from "./Favorites";

import Profile from "./Profile";

import Rewards from "./Rewards";

import PointsHistory from "./PointsHistory";

import Notifications from "./Notifications";

import RoyalClub from "./RoyalClub";

import ProviderDashboard from "./ProviderDashboard";

import Onboarding from "./Onboarding";

import AdminPanel from "./AdminPanel";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Home: Home,
    
    Explore: Explore,
    
    ProviderProfile: ProviderProfile,
    
    MyBookings: MyBookings,
    
    Favorites: Favorites,
    
    Profile: Profile,
    
    Rewards: Rewards,
    
    PointsHistory: PointsHistory,
    
    Notifications: Notifications,
    
    RoyalClub: RoyalClub,
    
    ProviderDashboard: ProviderDashboard,
    
    Onboarding: Onboarding,
    
    AdminPanel: AdminPanel,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Explore" element={<Explore />} />
                
                <Route path="/ProviderProfile" element={<ProviderProfile />} />
                
                <Route path="/MyBookings" element={<MyBookings />} />
                
                <Route path="/Favorites" element={<Favorites />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/Rewards" element={<Rewards />} />
                
                <Route path="/PointsHistory" element={<PointsHistory />} />
                
                <Route path="/Notifications" element={<Notifications />} />
                
                <Route path="/RoyalClub" element={<RoyalClub />} />
                
                <Route path="/ProviderDashboard" element={<ProviderDashboard />} />
                
                <Route path="/Onboarding" element={<Onboarding />} />
                
                <Route path="/AdminPanel" element={<AdminPanel />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}