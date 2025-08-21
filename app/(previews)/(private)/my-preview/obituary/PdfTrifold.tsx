"use client";

import Image from "next/image";

export default function PdfTrifold({ data, loading }: any) {
    if (loading)
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', paddingTop: '2rem', paddingBottom: '2rem' }}>
                {/* NOTE: `animate-spin` is not supported in inline CSS. The element will be static. */}
                <div style={{ borderRadius: '9999px', height: '2rem', width: '2rem', borderBottomWidth: '2px', borderColor: '#00AFE5' }} />
            </div>
        );

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            </div>
            <style>
                {`
      .img {
        object-fit: cover !important;
      }
    `}
            </style>
            <div style={{width:'1800px', overflow:'auto'}}>
                <main
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: '#f2f3f4',
                        padding: '1rem',
                        width: '100%',
                        maxWidth: '1200px',
                        margin: '0 auto',
                        overflow: 'hidden',
                    }}
                >
                    {/* NOTE: `md:` responsive prefixes are not supported. Using desktop layout. */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '31% 33% auto',
                            gap: '1rem',
                            width: '100%',
                            fontFamily: 'sans-serif',
                            alignItems: 'start',
                            textAlign: 'center',
                            maxWidth: '1024px',
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                width: '100%',
                                borderRadius: '0.5rem',
                                position: 'relative',
                                padding: '1rem',
                                height: '100%',
                            }}
                        >
                            <div
                                style={{
                                    backgroundImage: 'linear-gradient(to top, rgba(255, 255, 255, 0.2), rgba(66, 85, 134, 0.8), #425586)',
                                    position: 'absolute',
                                    left: '50%',
                                    top: '0',
                                    transform: 'translateX(-50%)',
                                    width: '150px',
                                    height: '100%',
                                }}
                            />
                            <div
                                style={{
                                    marginBottom: '1rem',
                                    position: 'relative',
                                    marginTop: '6.5rem',
                                    zIndex: 1,
                                    padding: '12px 4px',
                                    backgroundColor: 'white',
                                    border: '1px solid #dbeafe',
                                    borderRadius: '2px',
                                }}
                            >
                                <Image
                                    src={data?.content?.page1.section1.bgImg || ""}
                                    alt="Photo of Jennifer Marie Thompson"
                                    width={250}
                                    height={250}
                                    style={{ borderRadius: '1px', objectFit: 'cover', }}
                                />


                            </div>
                            <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', marginTop: '4rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                                    <div style={{ width: '62px', transform: 'rotate(180deg)' }}>
                                        <svg xmlns="http://www.w3.org/2000/svg" height="60" width="60" viewBox="0 0 32 32">
                                            <g>
                                                <g id="right_x5F_quote">
                                                    <g>
                                                        <path style={{ fill: "#fff" }} d="M0,4v12h8c0,4.41-3.586,8-8,8v4c6.617,0,12-5.383,12-12V4H0z" />
                                                        <path style={{ fill: "#fff" }} d="M20,4v12h8c0,4.41-3.586,8-8,8v4c6.617,0,12-5.383,12-12V4H20z" />
                                                    </g>
                                                </g>
                                            </g>
                                        </svg>
                                    </div>
                                </div>
                                {/* NOTE: `line-clamp` requires vendor prefixes. */}
                                <p
                                    style={{
                                        textAlign: 'center',
                                        marginTop: '2rem',
                                        color: 'black',
                                        fontWeight: 'bold',
                                        fontSize: '25px',
                                        maxWidth: '241px',
                                        overflow: 'hidden',
                                        display: '-webkit-box',
                                        WebkitBoxOrient: 'vertical',
                                        WebkitLineClamp: 6,
                                        paddingBottom: '8px'
                                    }}
                                >
                                    {data?.content?.page1.section1.tagQuote || "My flesh and my heart may fail, but God is the strength of my heart and my portion forever."}
                                </p>
                            </div>
                        </div>

                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                width: '100%',
                                backgroundColor: 'white',
                                padding: '1.5rem 2rem',
                                position: 'relative',
                                border: '2px solid rgba(66, 85, 134, 0.9)',
                            }}
                        >
                            <div style={{ backgroundColor: '#425586', position: 'absolute', top: '0', left: '0' }} />
                            <h2
                                style={{
                                    fontWeight: '700',
                                    fontFamily: "'Playfair Display', serif",
                                    fontSize: '47px',
                                    lineHeight: '57px',
                                    color: '#425586',
                                    marginBottom: '1rem',
                                }}
                            >
                                Order of Service
                            </h2>
                            <p style={{ color: 'black',marginTop:'20px' }}>
                                <span style={{ fontWeight: 'bold' }}>Date:</span> {data?.content?.page1.section2.date || "TBD"} <br />
                                <span style={{ fontWeight: 'bold' }}>Visitation:</span> {data?.content?.page1.section2.visitation || "TBD"} <br />
                                <span style={{ fontWeight: 'bold' }}>Service:</span> {data?.content?.page1.section2.service || "TBD"} <br />
                                <span style={{ fontWeight: 'bold' }}>Location:</span>{" "}
                                {data?.content?.page1.section2.location || "TBD"}
                            </p>
                            {/* NOTE: `space-y` utility is emulated by adding margin to each child. */}
                            <div style={{ marginTop: '3.5rem', textAlign: 'center' }}>
                                {data?.content?.page1.section2.eventList.map((item, index) => (
                                    <div key={index} style={{ marginTop: index > 0 ? '1rem' : '0' }}>
                                        <img src="/img/leaf.png" alt="" style={{ width: '80px', margin: '0 auto', objectFit: 'cover' }} />
                                        <h3
                                            style={{
                                                fontSize: '1.125rem',
                                                color: '#425586',
                                                fontWeight: 'bold',
                                                overflow: 'hidden',
                                                display: '-webkit-box',
                                                WebkitBoxOrient: 'vertical',
                                                WebkitLineClamp: 1,
                                                paddingBottom: '8px'
                                            }}
                                        >
                                            {item.label}
                                        </h3>
                                        <p
                                            style={{
                                                color: 'black',
                                                overflow: 'hidden',
                                                display: '-webkit-box',
                                                WebkitBoxOrient: 'vertical',
                                                WebkitLineClamp: 3,
                                                paddingBottom: '8px'
                                            }}
                                        >
                                            {item.description}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div style={{ position: 'absolute', top: '0', left: '0', width: '50.1px', height: '50.4px', backgroundColor: '#3b4b7a', borderBottomRightRadius: '9999px' }} />
                            <div style={{ position: 'absolute', top: '-2px', left: '-2px', width: '50.1px', height: '5px', backgroundColor: '#f2f3f4' }} />
                            <div style={{ position: 'absolute', top: '-2px', left: '-2px', width: '5px', height: '50.2px', backgroundColor: '#f2f3f4' }} />
                            <div style={{ position: 'absolute', top: '0', right: '0', width: '49.2px', height: '50.4px', backgroundColor: '#3b4b7a', borderBottomLeftRadius: '9999px' }} />
                            <div style={{ position: 'absolute', top: '-2px', right: '-2px', width: '50.1px', height: '5px', backgroundColor: '#f2f3f4' }} />
                            <div style={{ position: 'absolute', top: '-2px', right: '-2px', width: '5px', height: '50.2px', backgroundColor: '#f2f3f4' }} />
                            <div style={{ position: 'absolute', bottom: '0', left: '0', width: '50.1px', height: '50.4px', backgroundColor: '#3b4b7a', borderTopRightRadius: '9999px' }} />
                            <div style={{ position: 'absolute', bottom: '-2px', left: '-2px', width: '50.1px', height: '5px', backgroundColor: '#f2f3f4' }} />
                            <div style={{ position: 'absolute', bottom: '-2px', left: '-2px', width: '5px', height: '50.2px', backgroundColor: '#f2f3f4' }} />
                            <div style={{ position: 'absolute', bottom: '0', right: '0', width: '49.2px', height: '50.4px', backgroundColor: '#3b4b7a', borderTopLeftRadius: '9999px' }} />
                            <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '50.1px', height: '5px', backgroundColor: '#f2f3f4' }} />
                            <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '5px', height: '50.2px', backgroundColor: '#f2f3f4' }} />
                        </div>

                        <div
                            style={{
                                width: '100%',
                                position: 'relative',
                                color: 'white',
                                borderRadius: '0.5rem',
                                padding: '3.5rem 1.5rem 1.5rem',
                            }}
                        >
                            <div
                                style={{
                                    backgroundImage: 'linear-gradient(to top, #4c6298, #425586)',
                                    position: 'absolute',
                                    top: '0',
                                    left: '0',
                                    width: '100%',
                                    height: '50%',
                                }}
                            />
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    height: '175px',
                                    alignItems: 'center',
                                    position: 'relative',
                                    zIndex: 1,
                                }}
                            >
                                <h2
                                    style={{
                                        fontWeight: '700',
                                        fontFamily: "'Playfair Display', serif",
                                        fontSize: '38px',
                                        lineHeight: '47px',
                                    }}
                                >
                                    {data?.content?.page1.section3.name || data?.user?.name}
                                </h2>
                                <p style={{ fontSize: '16px', marginTop: '0.75rem', textAlign: 'center', marginBottom: '1rem' }}>
                                    {data?.content?.page1.section3.description || "Beloved wife, mother, and grandmother"}
                                </p>
                            </div>
                            <div style={{ position: 'relative', zIndex: 1, width: '250px', height: '550px', margin: '0 auto' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '230px', margin: '0 auto' }}>
                                    <div
                                        style={{
                                            position: 'relative',
                                            width: '100%',
                                            height: '60px',
                                            borderTopLeftRadius: '16px',
                                            borderTopRightRadius: '16px',
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            marginLeft: '140px'
                                        }}
                                    >
                                        <svg
                                            viewBox="0 0 500 100"
                                            style={{ position: 'absolute', top: '-10px', left: '-68px', zIndex: 2, width: '400px', height: '400px' }}
                                        >
                                            <path id="curve" d="M 40,129 A 189,342 0 0,1 410,130" fill="transparent" />
                                            <text width="500" fill="white" fontSize="28" fontFamily="sans-serif" textAnchor="middle">
                                                <textPath href="#curve" startOffset="50%">
                                                    IN LOVING MEMORY
                                                </textPath>
                                            </text>
                                        </svg>
                                    </div>
                                    <div
                                        style={{
                                            overflow: 'hidden',
                                            borderTopLeftRadius: '120px',
                                            borderTopRightRadius: '120px',
                                            width: '200px',
                                            height: '340px',
                                            marginTop: '-0.5rem',
                                        }}
                                    >
                                        <Image
                                            src={data?.content?.page1.section3.bgImg || ""}
                                            alt="Jennifer Marie Thompson"
                                            width={240}
                                            height={280}
                                            style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                                        />
                                    </div>
                                    <div style={{ width: '100%', padding: '0.75rem 1rem', textAlign: 'center' }}>
                                        <p style={{ color: '#2A3A5F', fontWeight: 'bold', fontSize: '16px' }}>
                                            {data?.content?.page1.section3.DOB || "October 14, 1965"}
                                            <br />– {data?.content?.page1.section3.DOD || "N/A"}
                                        </p>
                                    </div>
                                    <div style={{ position: 'absolute', left: '0', bottom: '10px', border: '1px solid #425586', height: '22rem' }} />
                                    <div style={{ position: 'absolute', width: '100%', border: '1px solid #425586', left: '0', bottom: '70px' }} />
                                    <div style={{ position: 'absolute', right: '0', bottom: '10px', border: '1px solid #425586', height: '22rem' }} />
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
                <main
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        width: '100%',
                        alignItems: 'center',
                        backgroundColor: '#f2f3f4',
                        padding: '2rem 1rem 3rem',
                        maxWidth: '1200px',
                        margin: '0 auto',
                        overflow: 'hidden',
                        marginBottom: '4.5rem',
                    }}
                >
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '31% 32% auto',
                            gap: '3rem',
                            width: '100%',
                            padding: '3rem 1rem 0',
                            fontFamily: 'sans-serif',
                            color: '#2A3A5F',
                        }}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', margin: '0 auto' }}>
                            <div style={{ position: 'relative' }}>
                                <div
                                    style={{
                                        marginBottom: '6rem',
                                        position: 'relative',
                                        zIndex: 1,
                                        padding: '12px 4px',
                                        backgroundColor: 'white',
                                        border: '1px solid #dbeafe',
                                        borderRadius: '2px',
                                    }}
                                >
                                    <Image
                                        src={data?.content?.page2.section1.bgImg1 || ""}
                                        alt="Vintage photo 1"
                                        width={260}
                                        height={250}
                                        style={{ borderRadius: '2px', height: '360px', objectFit: 'cover', border: '1px solid #dbeafe' }}
                                    />
                                </div>
                                <div
                                    style={{
                                        zIndex: 1,
                                        padding: '12px 4px 60px',
                                        backgroundColor: 'white',
                                        border: '1px solid #dbeafe',
                                        borderRadius: '2px',
                                        position: 'absolute',
                                        bottom: '-50px',
                                        right: '-80px',
                                    }}
                                >
                                    <Image
                                        src={data?.content?.page2.section1.bgImg2 || ""}
                                        alt="Vintage photo 2"
                                        width={230}
                                        height={250}
                                        style={{ borderRadius: '2px', height: '200px', objectFit: 'cover', border: '1px solid #dbeafe' }}
                                    />
                                </div>
                            </div>
                            <div style={{ marginTop: '-20px' }}>
                                <h2
                                    style={{
                                        color: '#425586',
                                        width: '100%',
                                        textAlign: 'left',
                                        fontFamily: "'Playfair Display', serif",
                                        fontWeight: 'bold',
                                        fontSize: '40px',
                                        marginBottom: '1rem',
                                        position: 'relative',
                                        zIndex: 10,
                                    }}
                                >
                                    {data?.content?.page2.section1.title || "Early Years"}
                                </h2>
                                <p
                                    style={{
                                        lineHeight: '1.625',
                                        width: '100%',
                                        textAlign: 'left',
                                        marginBottom: '1.5rem',
                                        maxWidth: '24rem',
                                        color: 'black',
                                        overflow: 'hidden',
                                        display: '-webkit-box',
                                        WebkitBoxOrient: 'vertical',
                                        WebkitLineClamp: 8,
                                    }}
                                >
                                    {data?.content?.page2.section1.description || "Please Enter Detail here from Dashboard"}
                                </p>
                            </div>
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                textAlign: 'center',
                                margin: '0 auto',
                            }}
                        >
                            <h2
                                style={{
                                    color: '#425586',
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 'bold',
                                    fontSize: '40px',
                                    lineHeight: '45px',
                                    marginBottom: '2rem',
                                    maxWidth: '195px',
                                    margin: '0 auto',
                                }}
                            >
                                {data?.content?.page2.section2.title || "Career Highlights"}
                            </h2>
                            <div style={{ position: 'relative', width: '230px', marginTop: '60px' }}>

                                <div style={{ width: '20px', height: '20px', fontSize: '28px', marginLeft:'-300px', float: 'right' }}>✦</div>
                                <div style={{ width: '20px', height: '20px', fontSize: '28px', transform: 'rotate(66deg)', position: 'absolute', left: '12px', bottom: '112px', zIndex: 7 }}>✦</div>
                                <div
                                    style={{
                                        position: 'relative',
                                        width: '230px',
                                        marginBottom: '1.5rem',
                                        border: '1px solid #425586',
                                        borderRadius: '100%',
                                        overflow: 'hidden',
                                        padding: '10px',
                                    }}
                                >
                                    <div
                                        style={{
                                            position: 'absolute',
                                            top: '0',
                                            right: '0',
                                            bottom: '0',
                                            left: '0',
                                            borderRadius: '9999px',
                                            border: '1px solid #425586',
                                        }}
                                    />
                                    <Image
                                        src={data?.content?.page2.section2.bgImg || ""}
                                        alt="Jennifer Marie Thompson"
                                        width={280}
                                        height={380}
                                        style={{ objectFit: 'cover', height: '300px', borderRadius: '100%' }}
                                    />
                                </div>
                            </div>
                            <p
                                style={{
                                    lineHeight: '1.625',
                                    maxWidth: '20rem',
                                    color: 'black',
                                    overflow: 'hidden',
                                    display: '-webkit-box',
                                    WebkitBoxOrient: 'vertical',
                                    WebkitLineClamp: 12,
                                }}
                            >
                                {data?.content?.page2.section2.description || "Please Enter Detail here from Dashboard"}
                            </p>
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                textAlign: 'left',
                                position: 'relative',
                                margin: '0 auto',
                            }}
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                <h2
                                    style={{
                                        color: '#425586',
                                        fontFamily: "'Playfair Display', serif",
                                        fontWeight: 'bold',
                                        fontSize: '40px',
                                        marginBottom: '1rem',
                                    }}
                                >
                                    {data?.content?.page2.section3.title || "Family Life"}
                                </h2>
                                <p
                                    style={{
                                        color: 'black',
                                        lineHeight: '1.625',
                                        marginBottom: '1.5rem',
                                        maxWidth: '24rem',
                                        overflow: 'hidden',
                                        display: '-webkit-box',
                                        WebkitBoxOrient: 'vertical',
                                        WebkitLineClamp: 18,
                                    }}
                                >
                                    {data?.content?.page2.section3.description || "Please Enter Detail here from Dashboard"}
                                </p>
                            </div>
                            <div style={{ position: 'relative', height: '450px' }}>
                                <Image
                                    src={data?.content?.page2.section3.bgImg1 || ""}
                                    alt="Family photo"
                                    width={230}
                                    height={280}
                                    style={{
                                        borderTopLeftRadius: '9999px',
                                        borderTopRightRadius: '9999px',
                                        width: '220px',
                                        height: '100%',
                                        borderBottomLeftRadius: '0.5rem',
                                        borderBottomRightRadius: '0.5rem',
                                        objectFit: 'cover',
                                        boxShadow: '#42558696 17px 20px 15px 1px',
                                    }}
                                />
                                <div
                                    style={{
                                        zIndex: 1,
                                        padding: '12px 4px 20px',
                                        backgroundColor: 'white',
                                        border: '1px solid #dbeafe',
                                        borderRadius: '2px',
                                        position: 'absolute',
                                        bottom: '2rem',
                                        left: '100px',
                                        width: '220px',
                                        boxShadow: '#42558696 22px 2px 13px -6px',
                                    }}
                                >
                                    <div
                                        style={{
                                            position: 'absolute',
                                            left: '100px',
                                            top: '-0.75rem',
                                            width: '25px',
                                            height: '25px',
                                            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)',
                                            backgroundColor: '#e3dac9',
                                            borderRadius: '9999px',
                                        }}
                                    />
                                    <Image
                                        src={data?.content?.page2.section3.bgImg2 || ""}
                                        alt="Family small photo"
                                        width={280}
                                        height={80}
                                        style={{ borderRadius: '2px', width: '100%', height: '120px', objectFit: 'cover' }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}