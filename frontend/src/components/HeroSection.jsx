import React, { useState } from 'react';
import { Button } from './ui/button';
import { Search } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { setSearchedQuery } from '@/redux/jobSlice';
import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
    const [query, setQuery] = useState("");
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const searchJobHandler = () => {
        if (query.trim() !== "") {  // Prevent empty search
            dispatch(setSearchedQuery(query));
            navigate("/browse");
        }
    };

    // Detect Enter key press
    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            searchJobHandler();
        }
    };

    return (
        <div className='relative bg-gradient-to-r from-[#1E1E2E] to-[#3A3A55] py-20 text-white'>
            {/* Subtle Abstract Pattern */}
            <div className="absolute inset-0 bg-[url('/images/abstract-pattern.svg')] bg-cover bg-center opacity-10"></div>

            <div className='relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center'>
                <div className='flex flex-col gap-6'>
                    <span className='mx-auto px-6 py-2 rounded-full bg-white text-[#6A38C2] font-medium text-sm sm:text-base shadow-lg'>
                        Your Gateway to Dream Jobs
                    </span>
                    <h1 className='text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight'>
                        Find Your Next <br className='hidden sm:block' /> 
                        <span className='text-[#FFD700]'>Career Opportunity</span>
                    </h1>
                    <p className='text-lg sm:text-xl max-w-2xl mx-auto opacity-80'>
                        Join thousands of professionals who found their dream jobs with us. Start your journey today!
                    </p>
                    
                    {/* Search Bar with Glassmorphism Effect */}
                    <div className='flex w-full sm:w-[80%] md:w-[60%] lg:w-[50%] bg-white/10 backdrop-blur-md shadow-lg border border-white/20 pl-6 pr-2 rounded-full items-center gap-4 mx-auto'>
                        <input
                            type="text"
                            placeholder='Search for jobs, roles, or companies'
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={handleKeyDown} // Listen for Enter key
                            className='outline-none border-none w-full py-4 text-white placeholder-gray-300 bg-transparent'
                        />
                        <Button
                            onClick={searchJobHandler}
                            className="rounded-full bg-[#6A38C2] hover:bg-[#5b30a6] p-3"
                        >
                            <Search className='h-6 w-6 text-white' />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HeroSection;
