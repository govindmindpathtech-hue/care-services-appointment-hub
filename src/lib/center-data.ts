export const radiologyServices = [
  {
    title: "Sonography (USG)",
    group: "Radiology & Imaging",
    summary: "Ultrasound imaging using sound waves, without X-ray radiation.",
    detail:
      "A painless ultrasound examination can help view internal organs, soft tissues and pregnancy growth. The scan is performed and reported by a radiologist, according to the supplied service brief.",
    uses: [
      "Abdomen and pelvis",
      "Liver, gallbladder, pancreas and spleen",
      "Kidneys, prostate and urinary bladder",
      "Uterus and ovaries",
      "3D/4D pregnancy scans",
      "Breast, thyroid, neck and soft tissue",
    ],
  },
  {
    title: "Fetal Echocardiography",
    group: "Radiology & Imaging",
    summary: "A focused ultrasound examination of the unborn baby's heart.",
    detail:
      "This specialised scan examines the fetal heart chambers, valves, blood vessels and heartbeat. It may be advised for detailed evaluation, a high-risk pregnancy assessment or specialist follow-up.",
    uses: [
      "Detailed fetal heart evaluation",
      "High-risk pregnancy assessment",
      "Specialist follow-up",
    ],
    note: "When clinically indicated, it is typically advised around 18–24 weeks of pregnancy. Follow your clinician's advice.",
  },
  {
    title: "Color Doppler",
    group: "Radiology & Imaging",
    summary: "Ultrasound with color mapping to assess blood flow through vessels.",
    detail:
      "Color Doppler uses ultrasound to assess blood flow through arteries and veins. The appropriate examination depends on the referral and clinical question.",
    uses: [
      "Carotid Doppler",
      "Bilateral lower limb Doppler",
      "Obstetric / pregnancy Doppler",
      "Renal / abdominal Doppler",
    ],
  },
  {
    title: "Digital X-Ray",
    group: "Radiology & Imaging",
    summary: "Digital radiography for imaging bones, joints, spine and chest.",
    detail:
      "Digital radiography produces images that are reviewed and reported by a radiologist. Your doctor can advise which views are appropriate for your concern.",
    uses: [
      "Chest imaging",
      "Fractures",
      "Joint examinations",
      "Spine examinations",
      "Pre-surgery screening",
    ],
  },
  {
    title: "Digital Mammography",
    group: "Radiology & Imaging",
    summary: "Low-dose digital X-ray imaging designed for breast tissue.",
    detail:
      "Mammography may be used for breast screening when recommended, or to evaluate a lump, breast change or follow-up finding. Discuss the right timing with your doctor.",
    uses: [
      "Screening when recommended",
      "Evaluation of breast lumps or changes",
      "Follow-up imaging",
    ],
    note: "On the day of the scan, avoid talcum powder, lotion or deodorant on the chest and underarms.",
  },
  {
    title: "CT Scan",
    group: "Radiology & Imaging",
    summary: "Cross-sectional images created using X-rays and computer processing.",
    detail:
      "Computed tomography can produce detailed images of selected body structures. Whether contrast is needed depends on the examination prescribed.",
    uses: ["Head and brain", "Chest and lungs", "Abdomen and pelvis", "Bones"],
    note: "Some scans require contrast. Tell the staff about allergies, kidney problems or pregnancy before the examination.",
  },
  {
    title: "MRI",
    group: "Radiology & Imaging",
    summary: "Detailed soft-tissue imaging using a magnetic field and radio waves.",
    detail:
      "Magnetic Resonance Imaging does not use ionising radiation. The scan uses a strong magnetic field, so safety screening is important before entering the scanner room.",
    uses: [
      "Brain",
      "Spine",
      "Joints and ligaments",
      "Musculoskeletal structures",
      "Selected organs",
    ],
    note: "Before scanning, tell the staff about pacemakers, metal implants, clips, metal fragments or other safety concerns.",
  },
] as const;

export const heartNerveServices = [
  {
    title: "ECG — Electrocardiogram",
    summary:
      "A quick, painless resting test that records heart rate and rhythm using skin electrodes.",
    uses: [
      "Heartbeat checks",
      "Chest discomfort assessment",
      "Pre-surgery screening",
      "Blood pressure monitoring",
    ],
  },
  {
    title: "2D Echo — Echocardiography",
    summary: "Ultrasound images of the heart's chambers, valves and pumping movement.",
    uses: ["Heart pumping strength", "Valve assessment", "Cardiac follow-up"],
  },
  {
    title: "EEG — Electroencephalography",
    summary: "Records electrical activity of the brain using small sensors on the scalp.",
    uses: [
      "Seizure and epilepsy evaluation",
      "Fainting spells",
      "Sleep-related concerns",
      "Neurological evaluation",
    ],
  },
  {
    title: "NCV — Nerve Conduction Study",
    summary:
      "Measures how electrical signals travel through peripheral nerves in the arms or legs.",
    uses: ["Numbness", "Tingling", "Weakness", "Suspected nerve compression"],
  },
] as const;

export const pathologyCategories = [
  {
    title: "Routine Blood & Joint",
    tests: ["CBC", "Blood Group & Rh", "ESR", "Rheumatoid Factor (RF)"],
  },
  {
    title: "Sugar & Diabetes",
    tests: [
      "Fasting Blood Sugar (FBS/BSL)",
      "Post-Meal Sugar (PPBS)",
      "Random Sugar",
      "HbA1c",
      "Fasting Insulin",
    ],
  },
  {
    title: "Thyroid, Liver & Kidney",
    tests: [
      "Thyroid Profile (Total T3, T4, TSH)",
      "LFT",
      "Kidney Profile (KFT)",
      "Serum Electrolytes",
    ],
  },
  {
    title: "Heart & Lipid Markers",
    tests: [
      "Lipid Profile",
      "Lipoprotein (a)",
      "Apolipoprotein A1",
      "Apolipoprotein B",
      "Apo B : Apo A1 Ratio",
      "hs-CRP",
    ],
  },
  {
    title: "Vitamin & Iron Studies",
    tests: [
      "25 OH Vitamin D",
      "Vitamin B12",
      "Iron Studies",
      "Iron",
      "TIBC",
      "Transferrin Saturation",
      "Calcium",
    ],
  },
  {
    title: "Fever & Infection",
    tests: ["Dengue", "Malaria", "Typhoid (Widal)", "Chikungunya", "CRP", "Infection panels"],
  },
  {
    title: "Urine & Stool",
    tests: [
      "Urine Complete",
      "Urine Albumin-to-Creatinine Ratio (UACR)",
      "Urine Culture",
      "Pregnancy Urine Test",
      "Stool Exam",
    ],
  },
  {
    title: "Cancer / Tumor Markers",
    tests: [
      "PSA Total",
      "Free PSA / Total PSA Ratio",
      "CA-125",
      "CA 19-9",
      "CA 15-3",
      "AFP",
      "Beta hCG",
      "CEA",
    ],
    note: "Cancer marker tests are not recommended as standalone cancer screening tests. These tests should be performed only as advised by your treating doctor.",
  },
] as const;

export const packages = [
  {
    name: "Men's Health Plus",
    type: "Base",
    mrp: 8100,
    offer: 4300,
    inclusions: ["95 Blood Tests", "Urine", "ECG", "Chest X-Ray", "USG Abdomen & Pelvis"],
  },
  {
    name: "Female's Health Plus",
    type: "Base",
    mrp: 9300,
    offer: 5700,
    inclusions: [
      "95 Blood Tests",
      "Urine",
      "ECG",
      "Chest X-Ray",
      "USG Abdomen & Pelvis",
      "USG Breast",
    ],
  },
  {
    name: "Senior Citizen Male's Health Plus",
    type: "Base",
    mrp: 13200,
    offer: 7600,
    inclusions: ["Men's Health Plus", "2D Echo", "Carotid Doppler"],
  },
  {
    name: "Senior Citizen Female's Health Plus",
    type: "Base",
    mrp: 16500,
    offer: 10300,
    inclusions: [
      "95 Blood Tests",
      "Urine",
      "ECG",
      "2D Echo",
      "Carotid Doppler",
      "X-Ray",
      "USG",
      "Digital Mammography",
    ],
  },
  {
    name: "Cardiac Advanced Screening",
    type: "Add-On",
    mrp: 6200,
    offer: 3500,
    inclusions: ["Lp(a)", "Apo A1", "Apo B", "hs-CRP", "Apo B:A1 Ratio", "2D Echo"],
  },
  {
    name: "Diabetes Advanced Screening – Standard Package",
    type: "Add-On",
    mrp: 5200,
    offer: 3000,
    inclusions: [
      "UACR",
      "Fasting Blood Sugar (BSL)",
      "Postprandial Blood Sugar (PP)",
      "Fasting Insulin",
      "Carotid Doppler",
    ],
  },
  {
    name: "Diabetes Advanced Screening – Advanced Package",
    type: "Add-On",
    mrp: 11100,
    offer: 6000,
    inclusions: ["All Standard Package tests", "Bilateral Lower Limb Doppler Screening"],
  },
  {
    name: "Male Cancer Health Plus",
    type: "Add-On",
    mrp: 4000,
    offer: 2365,
    inclusions: ["AFP", "Beta hCG", "CA 19-9", "CEA", "Free PSA / Total PSA Ratio"],
    cancerMarkers: true,
  },
  {
    name: "Female Cancer Health Plus",
    type: "Add-On",
    mrp: 4300,
    offer: 2750,
    inclusions: ["AFP", "Beta hCG", "CA 19-9", "CA 125", "CA 15-3", "CEA"],
    cancerMarkers: true,
  },
] as const;

export const enquiryServices = [
  "General enquiry",
  "Sonography (USG)",
  "Fetal Echocardiography",
  "Color Doppler",
  "Digital X-Ray",
  "Digital Mammography",
  "CT Scan",
  "MRI",
  "ECG",
  "2D Echo",
  "EEG",
  "NCV",
  "Blood tests",
  "Home blood sample collection",
  "Men's Health Plus",
  "Female's Health Plus",
  "Senior Citizen Male's Health Plus",
  "Senior Citizen Female's Health Plus",
  "Cardiac Advanced Screening",
  "Diabetes Advanced Screening – Standard Package",
  "Diabetes Advanced Screening – Advanced Package",
  "Male Cancer Health Plus",
  "Female Cancer Health Plus",
] as const;
