import { CROP_DATABASE, CropProfile, RangeBand, SoilInput } from '../data/cropsData';

export interface CropPrediction {
  crop: CropProfile;
  overallScore: number; // 0 - 100
  status: 'Highly Suited' | 'Moderately Suited' | 'Marginal Fit' | 'Unsuitable';
  breakdown: {
    phScore: number;
    npkScore: number;
    moistureScore: number;
    climateScore: number;
    textureScore: number;
  };
  limitingFactors: string[];
  strengths: string[];
  amendmentAdvice: string[];
}

export interface SoilDiagnosticSummary {
  phClassification: 'Strongly Acidic' | 'Moderately Acidic' | 'Optimal Neutral' | 'Slightly Alkaline' | 'Alkaline';
  nitrogenLevel: 'Low' | 'Balanced' | 'High';
  phosphorusLevel: 'Low' | 'Balanced' | 'High';
  potassiumLevel: 'Low' | 'Balanced' | 'High';
  moistureStatus: 'Dry Stress' | 'Optimal' | 'Waterlogged Risk';
  organicStatus: 'Depleted' | 'Moderate' | 'Rich';
  fertilityIndex: number;
  priorityActions: string[];
}

function scoreBand(value: number, band: RangeBand): number {
  if (value >= band.optMin && value <= band.optMax) {
    return 100;
  }
  if (value < band.optMin) {
    if (value <= band.min) {
      const dist = band.min - value;
      const span = Math.max(1, band.optMin - band.min);
      return Math.max(5, Math.round(45 - (dist / span) * 40));
    }
    const ratio = (value - band.min) / Math.max(0.01, band.optMin - band.min);
    return Math.round(45 + ratio * 55);
  }
  if (value >= band.max) {
    const dist = value - band.max;
    const span = Math.max(1, band.max - band.optMax);
    return Math.max(5, Math.round(45 - (dist / span) * 40));
  }
  const ratio = (band.max - value) / Math.max(0.01, band.max - band.optMax);
  return Math.round(45 + ratio * 55);
}

export function diagnoseSoil(input: SoilInput): SoilDiagnosticSummary {
  let phClassification: SoilDiagnosticSummary['phClassification'] = 'Optimal Neutral';
  if (input.ph < 5.0) phClassification = 'Strongly Acidic';
  else if (input.ph < 5.8) phClassification = 'Moderately Acidic';
  else if (input.ph <= 7.0) phClassification = 'Optimal Neutral';
  else if (input.ph <= 7.6) phClassification = 'Slightly Alkaline';
  else phClassification = 'Alkaline';

  const nitrogenLevel = input.nitrogen < 40 ? 'Low' : input.nitrogen <= 105 ? 'Balanced' : 'High';
  const phosphorusLevel = input.phosphorus < 30 ? 'Low' : input.phosphorus <= 85 ? 'Balanced' : 'High';
  const potassiumLevel = input.potassium < 55 ? 'Low' : input.potassium <= 150 ? 'Balanced' : 'High';

  const moistureStatus =
    input.moisture < 35 ? 'Dry Stress' : input.moisture <= 75 ? 'Optimal' : 'Waterlogged Risk';

  const organicStatus =
    input.organicMatter < 2.2 ? 'Depleted' : input.organicMatter <= 4.5 ? 'Moderate' : 'Rich';

  const phHealth = scoreBand(input.ph, { min: 4.8, optMin: 5.8, optMax: 6.8, max: 7.8 });
  const nHealth = scoreBand(input.nitrogen, { min: 25, optMin: 55, optMax: 110, max: 140 });
  const pHealth = scoreBand(input.phosphorus, { min: 20, optMin: 40, optMax: 85, max: 125 });
  const kHealth = scoreBand(input.potassium, { min: 35, optMin: 65, optMax: 150, max: 195 });
  const omHealth = scoreBand(input.organicMatter, { min: 1.5, optMin: 3.0, optMax: 7.5, max: 10 });

  const fertilityIndex = Math.round(
    phHealth * 0.25 + nHealth * 0.2 + pHealth * 0.2 + kHealth * 0.15 + omHealth * 0.2
  );

  const priorityActions: string[] = [];
  if (input.ph < 5.4) {
    const limeTons = ((5.8 - input.ph) * 2.2).toFixed(1);
    priorityActions.push(
      `Apply ~${limeTons} t/ha of agricultural dolomitic lime 3 weeks before planting to lift pH toward 5.8–6.2.`
    );
  } else if (input.ph > 7.5) {
    priorityActions.push(
      'Incorporate elemental sulfur or acidic compost mulch to lower soil pH and unlock micronutrients.'
    );
  }

  if (nitrogenLevel === 'Low') {
    priorityActions.push(
      'Nitrogen is low: incorporate well-cured farmyard manure, legume green cover, or split-dose urea.'
    );
  }
  if (phosphorusLevel === 'Low') {
    priorityActions.push(
      'Phosphorus is deficient: apply basal DAP or rock phosphate in planting furrows, especially after liming.'
    );
  }
  if (potassiumLevel === 'Low') {
    priorityActions.push(
      'Potassium is limited: supplement with wood ash, composted crop residue, or muriate of potash (MOP).'
    );
  }
  if (organicStatus === 'Depleted') {
    priorityActions.push(
      'Organic matter is below 2.2%: apply 8–10 t/ha compost and retain mulch to improve moisture retention.'
    );
  }
  if (moistureStatus === 'Waterlogged Risk') {
    priorityActions.push(
      'Moisture exceeds 75%: construct raised beds or drainage channels unless cultivating paddy rice.'
    );
  } else if (moistureStatus === 'Dry Stress') {
    priorityActions.push(
      'Low root-zone moisture (<35%): prioritize drought-hardy crops (sorghum, cassava) or install drip mulching.'
    );
  }

  if (input.ec > 1500) {
    priorityActions.push(
      `High Electrical Conductivity (${input.ec} µS/cm): flush excess salts with clean irrigation water before sensitive seedling planting.`
    );
  } else if (input.ec < 150) {
    priorityActions.push(
      `Low Electrical Conductivity (${input.ec} µS/cm): low dissolved mineral ions; enrich soil with composted manure or balanced mineral NPK.`
    );
  }

  if (priorityActions.length === 0) {
    priorityActions.push(
      'Soil nutrient balance and pH are in healthy agronomic range; maintain fertility through seasonal crop rotation.'
    );
  }

  return {
    phClassification,
    nitrogenLevel,
    phosphorusLevel,
    potassiumLevel,
    moistureStatus,
    organicStatus,
    fertilityIndex,
    priorityActions,
  };
}

export function predictCrops(input: SoilInput): CropPrediction[] {
  const results: CropPrediction[] = CROP_DATABASE.map((crop) => {
    const phScore = scoreBand(input.ph, crop.ph);
    const nScore = scoreBand(input.nitrogen, crop.nitrogen);
    const pScore = scoreBand(input.phosphorus, crop.phosphorus);
    const kScore = scoreBand(input.potassium, crop.potassium);
    const npkScore = Math.round(nScore * 0.36 + pScore * 0.32 + kScore * 0.32);

    const moistureScore = scoreBand(input.moisture, crop.moisture);
    const tempScore = scoreBand(input.temperature, crop.temperature);
    const rainScore = scoreBand(input.rainfall, crop.rainfall);
    const climateScore = Math.round(tempScore * 0.55 + rainScore * 0.45);
    const omScore = scoreBand(input.organicMatter, crop.organicMatter);

    const textureScore = crop.preferredTextures.includes(input.texture)
      ? 100
      : input.texture === 'Loamy'
      ? 85
      : 62;

    const weighted =
      phScore * 0.23 +
      npkScore * 0.27 +
      moistureScore * 0.18 +
      climateScore * 0.18 +
      textureScore * 0.08 +
      omScore * 0.06;

    const overallScore = Math.min(99, Math.max(12, Math.round(weighted)));

    let status: CropPrediction['status'] = 'Unsuitable';
    if (overallScore >= 80) status = 'Highly Suited';
    else if (overallScore >= 64) status = 'Moderately Suited';
    else if (overallScore >= 46) status = 'Marginal Fit';

    const limitingFactors: string[] = [];
    const strengths: string[] = [];
    const amendmentAdvice: string[] = [];

    if (phScore >= 85) {
      strengths.push(`Soil pH (${input.ph.toFixed(1)}) sits right inside the optimal ${crop.ph.optMin}–${crop.ph.optMax} window.`);
    } else if (input.ph < crop.ph.optMin) {
      limitingFactors.push(`Soil too acidic (pH ${input.ph.toFixed(1)} vs ${crop.ph.optMin}+ target)`);
      amendmentAdvice.push(
        `Raise pH by +${(crop.ph.optMin - input.ph).toFixed(1)} using agricultural lime before sowing ${crop.name}.`
      );
    } else if (input.ph > crop.ph.optMax) {
      limitingFactors.push(`Soil too alkaline (pH ${input.ph.toFixed(1)} vs ≤${crop.ph.optMax} target)`);
      amendmentAdvice.push(`Add organic compost or gypsum/sulfur to buffer alkalinity for ${crop.name}.`);
    }

    if (nScore < 65) {
      if (input.nitrogen < crop.nitrogen.optMin) {
        limitingFactors.push(`Low Nitrogen (${input.nitrogen} mg/kg; prefers ${crop.nitrogen.optMin}+)`);
        amendmentAdvice.push(`Top-dress Nitrogen or intercrop with ${crop.rotationPartner}.`);
      } else {
        limitingFactors.push(`Excess Nitrogen (${input.nitrogen} mg/kg) risks leafy overgrowth`);
      }
    } else if (nScore >= 85) {
      strengths.push('Nitrogen level aligns cleanly with crop canopy needs.');
    }

    if (pScore < 65 && input.phosphorus < crop.phosphorus.optMin) {
      limitingFactors.push(`Low Phosphorus (${input.phosphorus} mg/kg; needs ${crop.phosphorus.optMin}+)`);
      amendmentAdvice.push('Apply basal phosphate or bone-meal compost along the planting row.');
    }

    if (kScore < 65 && input.potassium < crop.potassium.optMin) {
      limitingFactors.push(`Low Potassium (${input.potassium} mg/kg; prefers ${crop.potassium.optMin}+)`);
      amendmentAdvice.push('Add potash-rich compost or wood ash to strengthen root and fruit fill.');
    }

    if (moistureScore < 65) {
      if (input.moisture < crop.moisture.optMin) {
        limitingFactors.push(`Insufficient moisture (${input.moisture}% vs ${crop.moisture.optMin}% needed)`);
        amendmentAdvice.push('Use surface straw mulching or supplemental irrigation at flowering.');
      } else {
        limitingFactors.push(`Excess moisture (${input.moisture}% vs ≤${crop.moisture.optMax}%)`);
        amendmentAdvice.push('Plant on raised ridges with perimeter drainage.');
      }
    } else if (moistureScore >= 85) {
      strengths.push(`Root-zone moisture (${input.moisture}%) matches crop water demand.`);
    }

    if (climateScore < 65) {
      if (input.temperature < crop.temperature.optMin || input.temperature > crop.temperature.optMax) {
        limitingFactors.push(
          `Temperature (${input.temperature}°C) outside ideal ${crop.temperature.optMin}–${crop.temperature.optMax}°C`
        );
      }
      if (input.rainfall < crop.rainfall.optMin || input.rainfall > crop.rainfall.optMax) {
        limitingFactors.push(
          `Rainfall (${input.rainfall} mm) differs from optimal ${crop.rainfall.optMin}–${crop.rainfall.optMax} mm`
        );
      }
    }

    if (crop.preferredTextures.includes(input.texture)) {
      strengths.push(`${input.texture} soil texture supports strong root establishment.`);
    } else {
      limitingFactors.push(`${input.texture} texture is sub-optimal (prefers ${crop.preferredTextures.join(', ')})`);
    }

    if (input.ec > 1500) {
      limitingFactors.push(`Elevated soil EC salinity (${input.ec} µS/cm) may stress ${crop.name} roots`);
      amendmentAdvice.push('Leach excess soluble salts with clean irrigation before planting.');
    }

    if (amendmentAdvice.length === 0) {
      amendmentAdvice.push(`Ready to plant with standard organic compost maintenance and ${crop.rotationPartner} rotation.`);
    }

    return {
      crop,
      overallScore,
      status,
      breakdown: {
        phScore,
        npkScore,
        moistureScore,
        climateScore,
        textureScore,
      },
      limitingFactors,
      strengths,
      amendmentAdvice,
    };
  });

  return results.sort((a, b) => b.overallScore - a.overallScore);
}
