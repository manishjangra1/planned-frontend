import React from 'react'
import ScrollToTop from '../components/frontend/ScrollToTop'

const layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div>
                {children}
                <ScrollToTop/>
        </div>
    )
}

export default layout