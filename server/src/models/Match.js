import mongoose from 'mongoose';

const MatchSchema = new mongoose.Schema(
  {
    externalId: { type: String, trim: true, index: true, sparse: true },
    source: { type: String, enum: ['manual', 'api-football'], default: 'manual', index: true },
    title: { type: String, required: true, trim: true },
    homeTeam: { type: String, trim: true, default: '' },
    awayTeam: { type: String, trim: true, default: '' },
    homeLogo: { type: String, trim: true, default: '' },
    awayLogo: { type: String, trim: true, default: '' },
    opponent: { type: String, trim: true, default: '' },
    competition: { type: String, trim: true, default: '' },
    leagueCountry: { type: String, trim: true, default: '' },
    season: { type: String, trim: true, default: '' },
    round: { type: String, trim: true, default: '' },
    stadium: { type: String, trim: true, default: 'Estadio principal' },
    city: { type: String, trim: true, default: '' },
    matchDate: { type: Date, required: true },
    kickoffTimeTbd: { type: Boolean, default: false },
    notes: { type: String, trim: true, default: '' },
    apiStatus: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

MatchSchema.index({ matchDate: 1 });
MatchSchema.index({ externalId: 1, source: 1 }, { unique: true, sparse: true });

export default mongoose.model('Match', MatchSchema);
