const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch {}

const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const SITE_TEAM_PATH = path.resolve(__dirname, '../../client/src/data/therapistsData.json');
const DEFAULT_SLOTS = ['09:00 AM', '10:00 AM', '11:30 AM', '01:00 PM', '02:30 PM', '04:00 PM', '05:15 PM'];

const slugify = (name = '') =>
  name
    .toLowerCase()
    .replace(/,\s*(phd|psyd|lcsw|lmft|md).*$/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'therapist';

const isMissingString = (val) => typeof val !== 'string' || val.trim().length === 0;
const isMissingArray = (val) => !Array.isArray(val) || val.length === 0;

const migrate = async () => {
  if (!process.env.MONGO_URI) {
    console.error('❌ FATAL: MONGO_URI is not defined.');
    process.exit(1);
  }

  let siteTeam = [];
  if (fs.existsSync(SITE_TEAM_PATH)) {
    siteTeam = JSON.parse(fs.readFileSync(SITE_TEAM_PATH, 'utf8'));
  }

  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  const collection = mongoose.connection.db.collection('therapists');
  const docs = await collection.find({}).toArray();

  console.log(`Found ${docs.length} document(s) in therapists collection.`);

  for (const doc of docs) {
    const match =
      siteTeam.find(
        (item) =>
          (item.name && doc.name && item.name.toLowerCase() === doc.name.toLowerCase()) ||
          (item.slug && doc.slug && item.slug.toLowerCase() === doc.slug.toLowerCase())
      ) || null;

    const updates = {};

    if (isMissingString(doc.slug)) {
      updates.slug = match?.slug || slugify(doc.name);
    }
    if (isMissingString(doc.qualification)) {
      updates.qualification = match?.qualification || '[Add Qualification]';
    }
    if (isMissingString(doc.roleTitle)) {
      updates.roleTitle = match?.role || 'Clinical Therapist';
    }
    if (isMissingArray(doc.specialties)) {
      updates.specialties = Array.isArray(match?.specialties) ? match.specialties : [];
    }
    if (isMissingArray(doc.languages)) {
      updates.languages = Array.isArray(match?.languages) ? match.languages : ['English'];
    }
    if (isMissingArray(doc.sessionModes)) {
      updates.sessionModes = Array.isArray(match?.sessionModes)
        ? match.sessionModes
        : ['Online', 'In-Person'];
    }
    if (doc.fee === undefined || doc.fee === null || String(doc.fee).trim() === '') {
      updates.fee = match?.fee || '[Add Fee]';
    }
    if (
      doc.registrationNumber === undefined ||
      doc.registrationNumber === null ||
      String(doc.registrationNumber).trim() === ''
    ) {
      updates.registrationNumber = match?.registrationNumber || '[Add Registration No.]';
    }
    if (isMissingString(doc.summary)) {
      updates.summary =
        match?.summary || (doc.bio ? `${doc.bio.slice(0, 120).trim()}...` : '');
    }
    // Never overwrite existing bio or imageUrl if present
    if (isMissingString(doc.bio) && match?.bio) {
      updates.bio = match.bio;
    }
    if (isMissingString(doc.imageUrl) && match?.imageUrl) {
      updates.imageUrl = match.imageUrl;
    }
    if (isMissingArray(doc.availableSlots)) {
      updates.availableSlots = DEFAULT_SLOTS;
    }
    if (typeof doc.isActive !== 'boolean') {
      updates.isActive = true;
    }
    // Only backfill approved when missing (undefined/null) so explicit false stays false
    if (typeof doc.approved !== 'boolean') {
      updates.approved = true;
    }

    const changedKeys = Object.keys(updates);
    if (changedKeys.length > 0) {
      await collection.updateOne({ _id: doc._id }, { $set: updates });
      console.log(`✅ Updated "${doc.name}" (${doc._id}): filled [${changedKeys.join(', ')}]`);
    } else {
      console.log(`✓ No missing fields for "${doc.name}" (${doc._id})`);
    }
  }

  await mongoose.disconnect();
};

migrate().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
