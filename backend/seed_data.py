"""Seed data for CollegeLens. Curated from publicly-available info on prominent Indian colleges.
Figures are approximations for demo purposes.
"""

CAMPUS_IMG_1 = "https://images.pexels.com/photos/12091126/pexels-photo-12091126.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
CAMPUS_IMG_2 = "https://images.pexels.com/photos/35427325/pexels-photo-35427325.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
CAMPUS_IMG_3 = "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=940&h=650"
CAMPUS_IMG_4 = "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=940&h=650"


def _c(i, name, city, state, field, courses, exams, fpy, tf, pr, avg_p, hi_p, cut=None, yr=None, desc=""):
    return {
        "id": f"clg-{i:03d}",
        "name": name,
        "city": city,
        "state": state,
        "field": field,
        "courses": courses,
        "exams_accepted": exams,
        "fees_per_year": fpy,
        "total_fees": tf,
        "placement_rate": pr,
        "avg_package_lpa": avg_p,
        "highest_package_lpa": hi_p,
        "cutoff_percentile": cut,
        "established_year": yr,
        "image_url": [CAMPUS_IMG_1, CAMPUS_IMG_2, CAMPUS_IMG_3, CAMPUS_IMG_4][i % 4],
        "description": desc,
        "website": "https://example.edu.in",
    }


SEED_COLLEGES = [
    # ---- MCA colleges (Mumbai/Pune focus) ----
    _c(1, "VJTI Mumbai", "Mumbai", "Maharashtra", "MCA", ["MCA", "MSc CS"], ["MAH MCA CET"], 90000, 180000, 0.92, 8.5, 24.0, 99.2, 1887, "Premier engineering institute offering a 2-year MCA with strong Mumbai tech placements."),
    _c(2, "SPIT Mumbai", "Mumbai", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 110000, 220000, 0.88, 7.2, 18.0, 98.1, 1962, "Sardar Patel Institute with solid industry connect across Mumbai IT."),
    _c(3, "K J Somaiya Institute Mumbai", "Mumbai", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 140000, 280000, 0.85, 6.8, 14.5, 96.5, 1983, "Popular MCA programme in Vidyavihar with wide recruiter pool."),
    _c(4, "MET Institute of Computer Science", "Mumbai", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 120000, 240000, 0.82, 6.0, 12.0, 95.0, 1994, "Central Mumbai MCA known for practical industry curriculum."),
    _c(5, "Thadomal Shahani Engineering College", "Mumbai", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 115000, 230000, 0.80, 5.8, 11.5, 94.5, 1983, "Bandra-based engineering college with active MCA department."),
    _c(6, "Vivekanand Education Society", "Mumbai", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 100000, 200000, 0.78, 5.2, 10.5, 92.0, 1984, "Chembur-based institute with steady placement outcomes."),
    _c(7, "Pune Institute of Computer Technology", "Pune", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 95000, 190000, 0.90, 7.8, 22.0, 98.6, 1983, "PICT — a top Pune college with excellent tech placements."),
    _c(8, "MIT WPU Pune", "Pune", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 130000, 260000, 0.84, 6.5, 14.0, 96.0, 1983, "Large Pune campus with modern labs and industry tie-ups."),
    _c(9, "Symbiosis Institute of Computer Studies", "Pune", "Maharashtra", "MCA", ["MCA"], ["SET", "MAH MCA CET"], 180000, 360000, 0.88, 7.5, 17.0, 97.2, 1985, "Symbiosis ecosystem, strong alumni network."),
    _c(10, "DY Patil Pune", "Pune", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 125000, 250000, 0.76, 5.4, 10.0, 93.0, 1984, "Akurdi-based campus with growing IT placement cell."),
    _c(11, "Fergusson College", "Pune", "Maharashtra", "MCA", ["MCA", "MSc CS"], ["MAH MCA CET"], 70000, 140000, 0.74, 5.0, 9.5, 90.0, 1885, "Heritage institute with a low-fee MCA programme."),
    _c(12, "Mumbai University Dept of Computer Science", "Mumbai", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 40000, 80000, 0.70, 4.8, 9.0, 88.0, 1857, "Very affordable MCA option from a reputed public university."),

    # ---- Science (BSc) ----
    _c(13, "St. Xavier's College Mumbai", "Mumbai", "Maharashtra", "Science", ["BSc CS", "BSc IT", "BSc Physics"], ["Merit-based"], 30000, 90000, 0.84, 5.5, 14.0, 95.0, 1869, "Autonomous, academically prestigious institute in Mumbai."),
    _c(14, "Ramnarain Ruia Autonomous College", "Mumbai", "Maharashtra", "Science", ["BSc CS", "BSc IT"], ["Merit-based"], 25000, 75000, 0.78, 5.0, 11.0, 93.0, 1937, "Strong science programmes with autonomy status."),
    _c(15, "Mithibai College", "Mumbai", "Maharashtra", "Science", ["BSc IT", "BSc Bio"], ["Merit-based"], 28000, 84000, 0.74, 4.6, 9.5, 92.0, 1961, "Vile Parle-based with popular IT stream."),
    _c(16, "Fergusson College Pune (BSc)", "Pune", "Maharashtra", "Science", ["BSc CS", "BSc Physics"], ["Merit-based"], 20000, 60000, 0.72, 4.5, 9.0, 89.0, 1885, "Iconic Pune institute with strong science departments."),
    _c(17, "St. Stephen's College", "Delhi", "Delhi", "Science", ["BSc Physics", "BSc Maths"], ["CUET", "Merit-based"], 45000, 135000, 0.82, 6.0, 15.0, 98.0, 1881, "Top-rated Delhi institute affiliated to DU."),
    _c(18, "Miranda House", "Delhi", "Delhi", "Science", ["BSc Physics", "BSc Chem"], ["CUET"], 30000, 90000, 0.80, 5.5, 12.5, 97.0, 1948, "Iconic DU women's college, #1 ranked by NIRF."),
    _c(19, "Hansraj College", "Delhi", "Delhi", "Science", ["BSc CS", "BSc Maths"], ["CUET"], 32000, 96000, 0.79, 5.4, 12.0, 96.5, 1948, "Highly ranked DU college with strong CS programme."),
    _c(20, "Loyola College Chennai", "Chennai", "Tamil Nadu", "Science", ["BSc CS", "BSc Physics"], ["Merit-based"], 35000, 105000, 0.81, 5.6, 13.0, 95.5, 1925, "Premier South Indian autonomous college."),

    # ---- Engineering ----
    _c(21, "IIT Bombay", "Mumbai", "Maharashtra", "Engineering", ["BTech CS", "BTech EE"], ["JEE Advanced"], 230000, 920000, 0.96, 21.8, 200.0, 99.9, 1958, "India's top engineering institute."),
    _c(22, "COEP Pune", "Pune", "Maharashtra", "Engineering", ["BTech CS", "BTech Mech"], ["MHT CET", "JEE Main"], 90000, 360000, 0.93, 12.5, 54.0, 99.4, 1854, "Oldest engineering college in Asia, outstanding placements."),
    _c(23, "VJTI (BTech)", "Mumbai", "Maharashtra", "Engineering", ["BTech CS", "BTech IT"], ["MHT CET", "JEE Main"], 90000, 360000, 0.91, 11.5, 45.0, 99.1, 1887, "Legendary Mumbai engineering institute."),
    _c(24, "NMIMS Mukesh Patel SoT", "Mumbai", "Maharashtra", "Engineering", ["BTech CS", "BTech AI"], ["NMIMS NPAT"], 370000, 1480000, 0.89, 9.5, 36.0, 96.0, 2006, "Private deemed-university engineering campus at Vile Parle."),
    _c(25, "PICT Pune (BE)", "Pune", "Maharashtra", "Engineering", ["BE Computer", "BE IT"], ["MHT CET"], 150000, 600000, 0.92, 10.5, 40.0, 98.5, 1983, "Pune's most recruited private engineering college."),

    # ---- Commerce ----
    _c(26, "HR College of Commerce", "Mumbai", "Maharashtra", "Commerce", ["BCom", "BAF"], ["Merit-based"], 25000, 75000, 0.76, 5.2, 11.0, 93.0, 1960, "Churchgate-based iconic commerce college."),
    _c(27, "NM College", "Mumbai", "Maharashtra", "Commerce", ["BCom", "BFM", "BBI"], ["Merit-based"], 28000, 84000, 0.78, 5.4, 12.0, 94.5, 1964, "Very popular commerce institute at Vile Parle."),
    _c(28, "SRCC Delhi", "Delhi", "Delhi", "Commerce", ["BCom(H)", "BA Eco(H)"], ["CUET"], 50000, 150000, 0.90, 9.2, 30.0, 99.5, 1926, "Shri Ram College of Commerce, #1 commerce college nationally."),
    _c(29, "Symbiosis College of Arts & Commerce", "Pune", "Maharashtra", "Commerce", ["BCom", "BBA"], ["Merit-based"], 60000, 180000, 0.75, 5.0, 10.5, 92.0, 1983, "Vibrant campus in the heart of Pune."),

    # ---- Management (MBA) ----
    _c(30, "JBIMS Mumbai", "Mumbai", "Maharashtra", "Management", ["MBA", "MMS"], ["CAT", "MAH CET"], 310000, 620000, 0.98, 25.0, 85.0, 99.8, 1965, "Legendary Mumbai B-school, excellent finance placements."),
    _c(31, "SIMSREE Mumbai", "Mumbai", "Maharashtra", "Management", ["MMS"], ["MAH CET"], 140000, 280000, 0.95, 19.5, 40.0, 99.4, 1980, "Sydenham Institute — strong MMS programme."),
    _c(32, "SIBM Pune", "Pune", "Maharashtra", "Management", ["MBA"], ["SNAP"], 1150000, 2300000, 0.97, 23.0, 70.0, 98.5, 1978, "Symbiosis flagship B-school."),
    _c(33, "IIM Ahmedabad", "Ahmedabad", "Gujarat", "Management", ["MBA"], ["CAT"], 1250000, 2500000, 0.99, 35.0, 130.0, 99.9, 1961, "India's premier B-school."),

    # ---- Arts ----
    _c(34, "Wilson College", "Mumbai", "Maharashtra", "Arts", ["BA English", "BA Psych"], ["Merit-based"], 18000, 54000, 0.68, 4.0, 8.0, 88.0, 1832, "Heritage South Mumbai arts college."),
    _c(35, "Lady Shri Ram College", "Delhi", "Delhi", "Arts", ["BA Psych", "BA Eco"], ["CUET"], 35000, 105000, 0.82, 6.5, 14.0, 98.0, 1956, "Premier Delhi women's arts college."),
    _c(36, "St. Xavier's Arts (Mumbai)", "Mumbai", "Maharashtra", "Arts", ["BA", "BMM"], ["Merit-based"], 30000, 90000, 0.78, 5.2, 11.0, 94.0, 1869, "Mass-media and humanities excellence."),

    # ---- More MCA budget options ----
    _c(37, "Datta Meghe Mumbai", "Mumbai", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 85000, 170000, 0.72, 4.8, 9.0, 88.0, 1988, "Airoli-based institute, budget-friendly MCA option."),
    _c(38, "Sinhgad Institute Pune", "Pune", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 100000, 200000, 0.74, 5.0, 10.0, 90.0, 1993, "Large Sinhgad group with Pune-wide network."),
    _c(39, "Bharati Vidyapeeth IMED", "Pune", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 110000, 220000, 0.77, 5.6, 11.0, 92.5, 1983, "Deemed-university MCA with decent ROI."),
    _c(40, "SIES Mumbai", "Mumbai", "Maharashtra", "MCA", ["MCA"], ["MAH MCA CET"], 98000, 196000, 0.80, 5.8, 11.5, 93.5, 1960, "Nerul-based MCA with reliable placements."),
]


SEED_CONSULTANTS = [
    {
        "id": "con-001",
        "name": "Priya Menon",
        "title": "Career Guidance Counsellor (10th-12th)",
        "expertise": ["Stream selection", "Science careers", "Board exam planning"],
        "bio": "12+ years guiding 10th-pass students to choose the right stream. Psychologist-turned-counsellor.",
        "avatar": "https://images.unsplash.com/photo-1749700332258-775b1b6b9cd5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNzl8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMHNtaWxpbmd8ZW58MHx8fHwxNzc2ODQ4MTc3fDA&ixlib=rb-4.1.0&q=85",
        "rating": 4.9,
        "reviews_count": 432,
        "languages": ["English", "Hindi", "Marathi"],
        "slots": ["Mon 4-6 PM", "Wed 5-7 PM", "Sat 10 AM-1 PM"],
        "fee_per_session": 0,
    },
    {
        "id": "con-002",
        "name": "Rahul Deshmukh",
        "title": "IT & MCA Career Mentor",
        "expertise": ["MCA admissions", "Software careers", "MAH MCA CET"],
        "bio": "IIT-B alum. Mentored 800+ MCA aspirants to Pune & Mumbai top colleges.",
        "avatar": "https://images.pexels.com/photos/7580940/pexels-photo-7580940.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "rating": 4.8,
        "reviews_count": 316,
        "languages": ["English", "Hindi", "Marathi"],
        "slots": ["Tue 6-8 PM", "Thu 6-8 PM", "Sun 11 AM-2 PM"],
        "fee_per_session": 0,
    },
    {
        "id": "con-003",
        "name": "Dr. Anjali Nair",
        "title": "Science & Research Pathways",
        "expertise": ["PCMB stream", "Research careers", "Medical entrance"],
        "bio": "PhD in Biotech. Helps students map 11th-12th PCB/PCM choices to future research careers.",
        "avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&h=400",
        "rating": 4.7,
        "reviews_count": 211,
        "languages": ["English", "Hindi", "Malayalam"],
        "slots": ["Mon 7-9 PM", "Fri 5-7 PM"],
        "fee_per_session": 0,
    },
    {
        "id": "con-004",
        "name": "Arjun Kapoor",
        "title": "Commerce & Finance Mentor",
        "expertise": ["Commerce stream", "CA/CFA careers", "BCom colleges"],
        "bio": "CA with 10 years in finance consulting. Guides students choosing commerce after 10th.",
        "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&h=400",
        "rating": 4.6,
        "reviews_count": 178,
        "languages": ["English", "Hindi", "Punjabi"],
        "slots": ["Wed 7-9 PM", "Sat 3-5 PM"],
        "fee_per_session": 0,
    },
    {
        "id": "con-005",
        "name": "Sneha Iyer",
        "title": "Arts, Design & Liberal Careers",
        "expertise": ["Arts stream", "Design colleges", "Humanities careers"],
        "bio": "MA Psychology + design school alum. Opens up humanities and creative paths for students.",
        "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&h=400",
        "rating": 4.9,
        "reviews_count": 289,
        "languages": ["English", "Hindi", "Tamil"],
        "slots": ["Tue 4-6 PM", "Sun 10 AM-1 PM"],
        "fee_per_session": 0,
    },
    {
        "id": "con-006",
        "name": "Vikram Shah",
        "title": "Engineering & JEE Strategist",
        "expertise": ["JEE Main/Advanced", "Engineering colleges", "PCM planning"],
        "bio": "IIT-Delhi. 15 years coaching aspirants across Mumbai and Pune.",
        "avatar": "https://images.unsplash.com/photo-1618077360395-f3068be8e001?auto=format&fit=crop&w=400&h=400",
        "rating": 4.8,
        "reviews_count": 402,
        "languages": ["English", "Hindi", "Gujarati"],
        "slots": ["Mon 6-8 PM", "Thu 7-9 PM", "Sat 2-5 PM"],
        "fee_per_session": 0,
    },
]
