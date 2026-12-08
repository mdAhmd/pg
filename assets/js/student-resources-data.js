
/*
  STUDENT RESOURCE DATA
  Supports different subjects for every programme and year.

  Backward compatibility:
  - Existing department.subjects is retained.
  - If year-specific subjects are unavailable,
    the website falls back to department.subjects.
  - Existing password keys remain unchanged.
*/

window.STUDENT_RESOURCE_DATA = {

  whatsappNumber: "+917869231186",
  paymentNumber: "7869231186",

  individualQr: "assets/img/qr20.jpg",
  bundleQr: "assets/img/qr100.jpg",

  departments: {

    commerce: {
      name: "Commerce",

      programs: [
        { id: "bcom", name: "B.Com", years: [1, 2, 3] },
        { id: "bfsi", name: "BFSI", years: [1, 2, 3] },
        { id: "mcom-accounting-finance", name: "M.Com. Accounting & Finance", years: [1, 2] },
        { id: "mcom-business-management", name: "M.Com. Business Management", years: [1, 2] },
        { id: "pgdca", name: "PGDCA", years: [1] }
      ],

      // Legacy fallback. Keep this for compatibility.
      subjects: [
        "Financial Accounting",
        "Business Law",
        "Business Communication",
        "Business Mathematics",
        "Rural Banking",
        "Cost Accounting",
        "English",
        "Hindi",
        "Understanding India",
        "Tourism",
        "Corporate Accounting",
        "Business Statistics & Decision",
        "Business Economics",
        "Corporate Law",
        "Advance Financial Accounting",
        "Advertising & Sells Management",
        "Fundamental of Management"
       
      
      
      ]
    },

    arts: {
      name: "Arts",

      programs: [
        { id: "ba", name: "B.A.", years: [1, 2, 3, 4] },
        { id: "ma-hindi", name: "M.A. Hindi", years: [1, 2] },
        { id: "ma-english", name: "M.A. English", years: [1, 2] },
        { id: "ma-political-science", name: "M.A. Political Science", years: [1, 2] },
        { id: "ma-economics", name: "M.A. Economics", years: [1, 2] },
        { id: "ma-history", name: "M.A. History", years: [1, 2] }
      ],

      subjects: [
        "Hindi Literature",
        "English Literature",
        "Political Science",
        "History",
        "Economics",
        "Sociology",
        "Sanskrit",
        "Geography"
      ]
    },

    science: {
      name: "Science",

      programs: [
        { id: "bsc-biology", name: "B.Sc. (Biology group)", years: [1, 2, 3] },
        { id: "bsc-mathematics", name: "B.Sc. (Maths group)", years: [1, 2, 3] },
        { id: "msc-chemistry", name: "M.Sc. Chemistry", years: [1, 2] },
        { id: "msc-mathematics", name: "M.Sc. Mathematics", years: [1, 2] },
        { id: "msc-botany", name: "M.Sc. Botany", years: [1, 2] },
        { id: "msc-zoology", name: "M.Sc. Zoology", years: [1, 2] }
      ],

      subjects: [
        "Physics",
        "Chemistry",
        "Mathematics",
        "Botany",
        "Zoology",
        "Environmental Science",
        "Computer Science (basics)"
      ]
    }
  },

  /*
    YEAR-WISE SUBJECTS

    Format:
    "department|program|year": [
      "Subject 1",
      "Subject 2"
    ]

    Add subjects separately for every programme/year.
  */

  subjectsByYear: {

    // COMMERCE - B.COM

    "commerce|bcom|1": [
        "Financial Accounting",
        "Business Law",
        "Business Communication",
        "Business Mathematics",
        "Rural Banking",
        "Cost Accounting",
        "English",
        "Hindi",
        "Understanding India",
        "Tourism"
      // Add B.Com first-year subjects here.
    ],

    "commerce|bcom|2": [
        "Corporate Accounting",
        "Business Statistics & Decision",
        "Business Economics",
        "Corporate Law",
        "Advance Financial Accounting",
        "Advertising & Sells Management",
        "Fundamental of Management",
        "English",
        "Hindi",
        "Understanding India",
        "Tourism"
      
      // Add B.Com second-year subjects here.
    ],

    "commerce|bcom|3": [
      // Add B.Com third-year subjects here.
    ],

    // COMMERCE - BFSI

    "commerce|bfsi|1": [],
    "commerce|bfsi|2": [],
    "commerce|bfsi|3": [],

    // M.COM ACCOUNTING & FINANCE

    "commerce|mcom-accounting-finance|1": [],
    "commerce|mcom-accounting-finance|2": [],

    // M.COM BUSINESS MANAGEMENT

    "commerce|mcom-business-management|1": [],
    "commerce|mcom-business-management|2": [],

    // PGDCA

    "commerce|pgdca|1": [],

    // ARTS - B.A.

    "arts|ba|1": [],
    "arts|ba|2": [],
    "arts|ba|3": [],
    "arts|ba|4": [],

    // SCIENCE - B.SC BIOLOGY

    "science|bsc-biology|1": [],
    "science|bsc-biology|2": [],
    "science|bsc-biology|3": [],

    // SCIENCE - B.SC MATHEMATICS

    "science|bsc-mathematics|1": [],
    "science|bsc-mathematics|2": [],
    "science|bsc-mathematics|3": [],

  },

  /*
    GET SUBJECTS

    This function returns the correct subjects based on
    department, programme and year.

    If no year-specific subjects exist, it uses the
    old department-level subjects automatically.
  */

  getSubjects: function(departmentId, programId, year) {

    const department = this.departments[departmentId];

    if (!department) return [];

    const key = `${departmentId}|${programId}|${year}`;

    const yearSubjects = this.subjectsByYear[key];

    if (Array.isArray(yearSubjects) && yearSubjects.length > 0) {
      return yearSubjects;
    }

    return department.subjects || [];
  },

  /*
    INDIVIDUAL PASSWORDS
    Existing password keys preserved.
  */

  individualPasswords: {

    "commerce|bcom|1|important|financial-accounting": "finance",
    "commerce|bcom|1|important|business-law": "business",
    "commerce|bcom|1|important|business-economics": "business",
    "commerce|bcom|1|important|business-communication": "business",
    "commerce|bcom|1|important|business-mathematics": "business",
    "commerce|bcom|1|important|rural-banking": "rural",
    "commerce|bcom|1|important|cost-accounting": "cost",
    "commerce|bcom|1|important|taxation-gst-income-tax": "tax",
    "commerce|bcom|1|important|banking-insurance": "banking",
    "commerce|bcom|1|important|computer-applications": "computer",
    "commerce|bcom|1|important|english": "english",
    "commerce|bcom|1|important|hindi": "hindi",
    "commerce|bcom|1|important|understanding-india": "india",
    "commerce|bcom|1|important|tourism": "tourism",

    "commerce|bcom|1|pyq|financial-accounting": "finance"

  },

  /*
    BUNDLE PASSWORDS
    Existing bundle passwords preserved.
  */

  bundlePasswords: {

    "commerce|bcom|1|pyq": "pyq",
    "commerce|bcom|2|pyq": "pyq",
    "commerce|bcom|3|pyq": "pyq"
    "commerce|bcom|1|important": "imp",

  }

};
