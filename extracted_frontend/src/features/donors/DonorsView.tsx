import React, { useState } from 'react';
import { bloodBankService } from '../../services/bloodBankService';
import { Donor, BloodGroup } from '../../types';
import { Search, UserPlus, Phone, Mail, CheckCircle2, Clock, X, HeartHandshake } from 'lucide-react';

export const DonorsView: React.FC = () => {
  const [donors, setDonors] = useState<Donor[]>(() => bloodBankService.getDonors());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDonorDetail, setSelectedDonorDetail] = useState<Donor | null>(null);

  // Form state for new donor
  const [fullName, setFullName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [hemoglobin, setHemoglobin] = useState('14.5');
  const [city, setCity] = useState('Boston, MA');

  React.useEffect(() => {
    return bloodBankService.subscribe(() => {
      setDonors([...bloodBankService.getDonors()]);
    });
  }, []);

  const filteredDonors = donors.filter((d) => {
    const matchesSearch = 
      d.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.contactEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.city.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesGroup = selectedGroup === 'ALL' || d.bloodGroup === selectedGroup;

    return matchesSearch && matchesGroup;
  });

  const handleRegisterDonor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) return;

    bloodBankService.addDonor({
      fullName,
      bloodGroup,
      contactEmail: email,
      contactPhone: phone || '+1 (555) 000-0000',
      hemoglobinLevel: parseFloat(hemoglobin) || 14.0,
      city
    });

    setFullName('');
    setEmail('');
    setPhone('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search Bar */}
      <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search donor name, ID, city, email..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-neutral-200 bg-neutral-50/50 focus:bg-white focus:outline-none focus:border-neutral-900 font-sans"
          />
        </div>

        {/* Action Button: Add New Donor */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-neutral-900 text-white font-medium text-xs hover:bg-neutral-800 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5 text-rose-400" />
            <span>Register New Donor</span>
          </button>
        </div>
      </div>

      {/* Donors Registry Table */}
      <div className="rounded-3xl bg-white border border-neutral-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
          <span className="font-mono text-xs font-semibold text-neutral-900">
            {filteredDonors.length} Verified Donors in Registry
          </span>
          <span className="text-[11px] font-mono text-neutral-400">Next collection cycle scheduled</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200/70 bg-neutral-50/60 text-[11px] font-mono text-neutral-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Donor ID</th>
                <th className="py-3.5 px-4">Full Name</th>
                <th className="py-3.5 px-4">Group</th>
                <th className="py-3.5 px-4">Eligibility Status</th>
                <th className="py-3.5 px-4">Last Donation</th>
                <th className="py-3.5 px-4">Total Units Given</th>
                <th className="py-3.5 px-4">Hemoglobin</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-5 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs">
              {filteredDonors.map((donor) => {
                const isEligible = donor.eligibility === 'Eligible';

                return (
                  <tr key={donor.id} className="hover:bg-neutral-50/70 transition-colors">
                    {/* Donor ID */}
                    <td className="py-3.5 px-5 font-mono font-medium text-neutral-900">
                      {donor.id}
                    </td>

                    {/* Name */}
                    <td className="py-3.5 px-4 font-semibold text-neutral-900">
                      <div>{donor.fullName}</div>
                      <div className="text-[10px] text-neutral-400 font-mono font-normal">{donor.contactEmail}</div>
                    </td>

                    {/* Group */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded font-mono font-bold text-xs ${
                        donor.bloodGroup === 'O-'
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : 'bg-neutral-100 text-neutral-800'
                      }`}>
                        {donor.bloodGroup}
                      </span>
                    </td>

                    {/* Eligibility */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                        isEligible
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}>
                        {isEligible ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Clock className="w-3 h-3 text-amber-600" />
                        )}
                        {donor.eligibility}
                      </span>
                    </td>

                    {/* Last Donation */}
                    <td className="py-3.5 px-4 font-mono text-neutral-600">
                      {donor.lastDonationDate}
                    </td>

                    {/* Total Donations */}
                    <td className="py-3.5 px-4 font-mono font-semibold text-neutral-900">
                      {donor.totalDonations} <span className="text-[10px] text-neutral-400 font-normal">donations</span>
                    </td>

                    {/* Hemoglobin */}
                    <td className="py-3.5 px-4 font-mono text-neutral-700">
                      {donor.hemoglobinLevel} g/dL
                    </td>

                    {/* Location */}
                    <td className="py-3.5 px-4 text-neutral-500">
                      {donor.city}
                    </td>

                    {/* Profile view */}
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => setSelectedDonorDetail(donor)}
                        className="px-2.5 py-1 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Donor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-neutral-200 max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="font-display font-bold text-base text-[#111318] flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-rose-600" />
                <span>Register Intake Donor</span>
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterDonor} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-500 mb-1 font-semibold">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Victoria Cole"
                    className="w-full p-2.5 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:border-neutral-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-500 mb-1 font-semibold">Blood Group</label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                    className="w-full p-2.5 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:border-neutral-900 font-mono"
                  >
                    <option value="O-">O- (Universal)</option>
                    <option value="O+">O+</option>
                    <option value="A-">A-</option>
                    <option value="A+">A+</option>
                    <option value="B-">B-</option>
                    <option value="B+">B+</option>
                    <option value="AB-">AB-</option>
                    <option value="AB+">AB+</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-500 mb-1 font-semibold">Clinical Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="donor@mail.com"
                    className="w-full p-2.5 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:border-neutral-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-500 mb-1 font-semibold">Contact Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full p-2.5 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:border-neutral-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-500 mb-1 font-semibold">Hemoglobin (g/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={hemoglobin}
                    onChange={(e) => setHemoglobin(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:border-neutral-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-500 mb-1 font-semibold">Location / City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-600 hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 shadow-sm"
                >
                  Register Donor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Donor Detail Drawer */}
      {selectedDonorDetail && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-neutral-200 max-w-md w-full p-6 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div>
                <span className="font-mono text-xs text-neutral-400">{selectedDonorDetail.id}</span>
                <h3 className="font-display font-bold text-lg text-[#111318]">{selectedDonorDetail.fullName}</h3>
              </div>
              <button 
                onClick={() => setSelectedDonorDetail(null)} 
                aria-label="Close modal"
                className="text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3.5 rounded-2xl bg-neutral-50 flex items-center justify-between">
                <span className="text-neutral-500 uppercase">Blood Type</span>
                <span className="text-rose-600 font-bold text-sm">{selectedDonorDetail.bloodGroup}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-neutral-50 flex items-center justify-between">
                <span className="text-neutral-500 uppercase">Hemoglobin Level</span>
                <span className="font-bold text-neutral-900">{selectedDonorDetail.hemoglobinLevel} g/dL</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-neutral-50 flex items-center justify-between">
                <span className="text-neutral-500 uppercase">Total Lifetime Donations</span>
                <span className="font-bold text-neutral-900">{selectedDonorDetail.totalDonations}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-neutral-50 flex items-center justify-between">
                <span className="text-neutral-500 uppercase">Next Eligible Date</span>
                <span className="font-bold text-neutral-900">{selectedDonorDetail.nextEligibleDate}</span>
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedDonorDetail(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
