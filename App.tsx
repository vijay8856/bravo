// import React, { useMemo, useState } from 'react';

// import {
//   FlatList,
//   Linking,
//   Pressable,
//   SafeAreaView,
//   Share,
//   StyleSheet,
//   Text,
//   TextInput,
//   View,
// } from 'react-native';

// import { EditPlansModal } from './src/components/EditPlansModal';
// import { usePersistedState } from './src/hooks/usePersistedState';
// import { FilterTab, Member, PaymentMode, PlanConfig, PlanType } from './src/types/gym';
// import {
//   buildRenewalMessage,
//   calculateExpiryDate,
//   calculatePlanTotal,
//   DEFAULT_PLAN_CATALOG,
//   getMembershipStatus,
// } from './src/utils/calculations';
// import { generateAndShareBravoSlip } from './src/utils/pdfSlip';
// export default function App() {

//   const [catalog, setCatalog] = usePersistedState<Record<PlanType, PlanConfig>>(
//     '@bravo2_catalog_v1',
//     DEFAULT_PLAN_CATALOG
//   );
//   const [members, setMembers] = usePersistedState<Member[]>('@bravo2_members_v1', []);
//   const [nextReceiptNo, setNextReceiptNo] = usePersistedState<number>('@bravo2_rno_v1', 1193);

//   const [editModalOpen, setEditModalOpen] = useState(false);
//   const [filter, setFilter] = useState<FilterTab>('all');
//   const [fullName, setFullName] = useState('');
//   const [phone, setPhone] = useState('');
//   const [plan, setPlan] = useState<PlanType>('monthly');
//   const [paymentMode, setPaymentMode] = useState<PaymentMode>('Online');
//   const [paidText, setPaidText] = useState('700');

//   const todayISO = new Date().toISOString().split('T')[0] ?? '';
//   const selectedConfig = catalog[plan];
//   const calculatedTotal = calculatePlanTotal(selectedConfig);

//   const handleSelectPlan = (p: PlanType) => {
//     setPlan(p);
//     setPaidText(String(calculatePlanTotal(catalog[p])));
//   };
//     // NEW MEMBERSHIP -> Saves & immediately generates PDF Receipt + Pass Slip
//   const handleNewPurchase = async () => {
//     if (!fullName.trim()) return;
//     const paid = Number(paidText) || 0;
//     const endDate = calculateExpiryDate(todayISO, selectedConfig.durationMonths);

//     const newMember: Member = {
//       id: String(Date.now()),
//       fullName: fullName.trim(),
//       phone: phone.trim() || 'N/A',
//       plan,
//       startDate: todayISO,
//       endDate,
//       totalFee: calculatedTotal,
//       amountPaid: paid,
//       dueAmount: Math.max(0, calculatedTotal - paid),
//       steamPassesLeft: selectedConfig.steamPasses,
//       saunaPassesLeft: selectedConfig.saunaPasses,
//       latestReceipt: {
//         receiptNo: nextReceiptNo,
//         type: 'new',
//         date: todayISO,
//         plan,
//         totalFee: calculatedTotal,
//         amountPaid: paid,
//         dueAmount: Math.max(0, calculatedTotal - paid),
//         paymentMode,
//         steamPassesIssued: selectedConfig.steamPasses,
//         saunaPassesIssued: selectedConfig.saunaPasses,
//       },
//     };
//      setMembers((prev) => [newMember, ...prev]);
//     setNextReceiptNo((n) => n + 1);
//     setFullName('');
//     setPhone('');

//     await generateAndShareBravoSlip(newMember, catalog);
//   };
//   // RENEWAL -> Extends expiry + Adds passes + Generates Renewal PDF Slip
//   const handleRenew = async (target: Member) => {
//     const cfg = catalog[target.plan];
//     const total = calculatePlanTotal(cfg);
//     const status = getMembershipStatus(target.endDate, todayISO);
//     const baseDate = status.state === 'expired' ? todayISO : target.endDate;
//     const newEndDate = calculateExpiryDate(baseDate, cfg.durationMonths);

//     const renewedMember: Member = {
//       ...target,
//       endDate: newEndDate,
//       totalFee: target.totalFee + total,
//       amountPaid: target.amountPaid + total,
//       steamPassesLeft: target.steamPassesLeft + cfg.steamPasses,
//       saunaPassesLeft: target.saunaPassesLeft + cfg.saunaPasses,
//       latestReceipt: {
//         receiptNo: nextReceiptNo,
//         type: 'renewal',
//         date: todayISO,
//         plan: target.plan,
//         totalFee: total,
//         amountPaid: total,
//         dueAmount: 0,
//         paymentMode: 'Online',
//         steamPassesIssued: cfg.steamPasses,
//         saunaPassesIssued: cfg.saunaPasses,
//       },
//     };

//     setMembers((prev) => prev.map((m) => (m.id === target.id ? renewedMember : m)));
//     setNextReceiptNo((n) => n + 1);

//     await generateAndShareBravoSlip(renewedMember, catalog);
//   };

//   const handleSendWhatsAppReminder = async (member: Member) => {
//     const status = getMembershipStatus(member.endDate, todayISO);
//     const msg = buildRenewalMessage(member, status);
//     const digits = member.phone.replace(/\D/g, '');
//     const waPhone = digits.length === 10 ? `91${digits}` : digits;
//     const url = `https://wa.me{waPhone}?text=${encodeURIComponent(msg)}`;
//     if (waPhone && (await Linking.canOpenURL(url))) {
//       await Linking.openURL(url);
//     } else {
//       await Share.share({ message: msg });
//     }
//   };

//   const visibleMembers = useMemo(() => {
//     if (filter === 'all') return members;
//     return members.filter((m) => getMembershipStatus(m.endDate, todayISO).state === filter);
//   }, [members, filter, todayISO]);

//   const totalCollected = useMemo(
//     () => members.reduce((sum, m) => sum + m.amountPaid, 0),
//     [members]
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.topBar}>
//         <Text style={styles.title}>BRAVO-2 GYM</Text>
//         <Pressable style={styles.editBtn} onPress={() => setEditModalOpen(true)}>
//           <Text style={styles.editBtnText}>Edit Plans / Passes</Text>
//         </Pressable>
//       </View>

//       <Text style={styles.summary}>
//         Next R.No: #{nextReceiptNo} • Total Collected: ₹{totalCollected}
//       </Text>

//       <View style={styles.card}>
//         <View style={styles.row}>
//           <TextInput
//             value={fullName}
//             onChangeText={setFullName}
//             placeholder="Member Name"
//             style={[styles.input, { flex: 1.3 }]}
//           />
//           <TextInput
//             value={phone}
//             onChangeText={setPhone}
//             placeholder="Mobile No."
//             keyboardType="phone-pad"
//             style={[styles.input, { flex: 1 }]}
//           />
//         </View>

//         <View style={styles.row}>
//           {(['monthly', 'quarterly', 'yearly'] as PlanType[]).map((key) => (
//             <Pressable
//               key={key}
//               onPress={() => handleSelectPlan(key)}
//               style={[styles.chip, plan === key && styles.chipActive]}
//             >
//               <Text style={plan === key ? styles.chipTextActive : styles.chipText}>
//                 {key.toUpperCase()} (₹{catalog[key].monthlyRate}/m)
//               </Text>
//             </Pressable>
//           ))}
//         </View>

//         <View style={styles.row}>
//           <TextInput
//             value={paidText}
//             onChangeText={setPaidText}
//             keyboardType="numeric"
//             placeholder="Paid ₹"
//             style={[styles.input, { flex: 1 }]}
//           />
//           {(['Cash', 'Online'] as PaymentMode[]).map((mode) => (
//             <Pressable
//               key={mode}
//               onPress={() => setPaymentMode(mode)}
//               style={[styles.chip, paymentMode === mode && styles.chipActive]}
//             >
//               <Text style={paymentMode === mode ? styles.chipTextActive : styles.chipText}>
//                 {mode}
//               </Text>
//             </Pressable>
//           ))}
//         </View>

//         <Text style={styles.preview}>
//           Fee: ₹{calculatedTotal} • {selectedConfig.steamPasses} Steam, {selectedConfig.saunaPasses}{' '}
//           Sauna • Exp: {calculateExpiryDate(todayISO, selectedConfig.durationMonths)}
//         </Text>

//         <Pressable style={styles.primaryBtn} onPress={handleNewPurchase}>
//           <Text style={styles.primaryBtnText}>Save & Generate PDF Receipt + Passes</Text>
//         </Pressable>
//       </View>

//       <View style={styles.row}>
//         {(['all', 'active', 'expiring_soon', 'expired'] as FilterTab[]).map((tab) => (
//           <Pressable
//             key={tab}
//             onPress={() => setFilter(tab)}
//             style={[styles.chip, filter === tab && styles.chipActive]}
//           >
//             <Text style={filter === tab ? styles.chipTextActive : styles.chipText}>
//               {tab.replace('_', ' ').toUpperCase()}
//             </Text>
//           </Pressable>
//         ))}
//       </View>

//       <FlatList<Member>
//         data={visibleMembers}
//         keyExtractor={(item) => item.id}
//         renderItem={({ item }) => {
//           const status = getMembershipStatus(item.endDate, todayISO);
//           return (
//             <View style={styles.memberItem}>
//               <View style={styles.rowBetween}>
//                 <Text style={styles.memberName}>{item.fullName}</Text>
//                 <Text style={styles.rno}>
//                   R.No #{item.latestReceipt.receiptNo} •{' '}
//                   {status.state === 'expired'
//                     ? `Expired (${status.daysOverdue}d)`
//                     : `${status.daysLeft}d left`}
//                 </Text>
//               </View>
//               <Text style={styles.meta}>
//                 {catalog[item.plan].label} • Exp: {item.endDate} • Paid: ₹{item.amountPaid}
//               </Text>
//               <Text style={styles.meta}>
//                 Passes: {item.steamPassesLeft} Steam, {item.saunaPassesLeft} Sauna
//               </Text>
//               <View style={[styles.row, { marginTop: 8 }]}>
//                 <Pressable
//                   style={styles.secondaryBtn}
//                   onPress={() => handleSendWhatsAppReminder(item)}
//                 >
//                   <Text style={styles.secondaryBtnText}>WhatsApp Reminder</Text>
//                 </Pressable>
//                 <Pressable style={styles.renewBtn} onPress={() => handleRenew(item)}>
//                   <Text style={styles.renewBtnText}>Renew & Issue PDF</Text>
//                 </Pressable>
//               </View>
//             </View>
//           );
//         }}
//       />

//       <EditPlansModal
//         visible={editModalOpen}
//         catalog={catalog}
//         onSave={setCatalog}
//         onClose={() => setEditModalOpen(false)}
//       />
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({

//   container: { flex: 1, padding: 14, backgroundColor: '#f3f4f6', gap: 8 },
// topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
// title: { fontSize: 22, fontWeight: '900', color: '#1e3a8a' },
// editBtn: { borderWidth: 1, borderColor: '#1e3a8a', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 8 },
// editBtnText: { color: '#1e3a8a', fontWeight: '700', fontSize: 12 },
// summary: { fontSize: 13, fontWeight: '600', color: '#374151' },
// card: { backgroundColor: '#fff', padding: 12, borderRadius: 10, gap: 8 },
// row: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' },
// rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
// input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 8, fontSize: 13 },
// chip: { paddingVertical: 5, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#fff' },
// chipActive: { backgroundColor: '#1e3a8a', borderColor: '#1e3a8a' },
// chipText: { fontSize: 11, color: '#111' },
// chipTextActive: { fontSize: 11, color: '#fff', fontWeight: '700' },
// preview: { fontSize: 12, fontWeight: '700', color: '#15803d' },
// primaryBtn: { backgroundColor: '#1e3a8a', padding: 11, borderRadius: 8, alignItems: 'center' },
// primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
// memberItem: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 8, gap: 4 },
// memberName: { fontSize: 15, fontWeight: '700' },
// rno: { fontSize: 12, fontWeight: '700', color: '#1e3a8a' },
// meta: { fontSize: 12, color: '#4b5563' },
// secondaryBtn: { borderWidth: 1, borderColor: '#16a34a', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6 },
// secondaryBtnText: { color: '#16a34a', fontWeight: '600', fontSize: 12 },
// renewBtn: { backgroundColor: '#1e3a8a', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6 },
// renewBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
// });
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Linking,
  Pressable,
 
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SafeAreaProvider,SafeAreaView } from 'react-native-safe-area-context';
import { EditPlansModal } from './src/components/EditPlansModal';
import { WelcomeSplash } from './src/components/WelcomeSplash';
import { usePersistedState } from './src/hooks/usePersistedState';
import { FilterTab, Member, PaymentMode, PlanConfig, PlanType } from './src/types/gym';
import {
  buildRenewalMessage,
  calculateExpiryDate,
  calculatePlanTotal,
  DEFAULT_PLAN_CATALOG,
  getMembershipStatus,
} from './src/utils/calculations';
import { generateAndShareBravoSlip } from './src/utils/pdfSlip';

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [catalog, setCatalog] = usePersistedState<Record<PlanType, PlanConfig>>(
    '@bravo2_catalog_v1',
    DEFAULT_PLAN_CATALOG
  );
  const [members, setMembers] = usePersistedState<Member[]>('@bravo2_members_v1', []);
  const [nextReceiptNo, setNextReceiptNo] = usePersistedState<number>('@bravo2_rno_v1', 1193);

  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [plan, setPlan] = useState<PlanType>('monthly');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Online');
  const [paidText, setPaidText] = useState<string>('700');

  const todayISO = new Date().toISOString().split('T')[0] ?? '';
  const selectedConfig = catalog[plan];
  const calculatedTotal = calculatePlanTotal(selectedConfig);

  const stats = useMemo(() => {
    let activeCount = 0;
    let expiringCount = 0;
    let collected = 0;

    for (const m of members) {
      collected += m.amountPaid;
      const st = getMembershipStatus(m.endDate, todayISO);
      if (st.state === 'active') activeCount += 1;
      if (st.state === 'expiring_soon') expiringCount += 1;
    }
    return { activeCount, expiringCount, collected };
  }, [members, todayISO]);

  const visibleMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesQuery =
        m.fullName.toLowerCase().includes(search.toLowerCase()) ||
        m.phone.includes(search);
      if (!matchesQuery) return false;
      if (filter === 'all') return true;
      return getMembershipStatus(m.endDate, todayISO).state === filter;
    });
  }, [members, filter, search, todayISO]);

  if (showSplash) {
    return <WelcomeSplash onContinue={() => setShowSplash(false)} />;
  }

  const handleSelectPlan = (p: PlanType) => {
    setPlan(p);
    setPaidText(String(calculatePlanTotal(catalog[p])));
  };

  const handleNewPurchase = async () => {
    if (!fullName.trim()) return;
    const paid = Number(paidText) || 0;
    const endDate = calculateExpiryDate(todayISO, selectedConfig.durationMonths);

    const newMember: Member = {
      id: String(Date.now()),
      fullName: fullName.trim(),
      phone: phone.trim() || 'N/A',
      plan,
      startDate: todayISO,
      endDate,
      totalFee: calculatedTotal,
      amountPaid: paid,
      dueAmount: Math.max(0, calculatedTotal - paid),
      steamPassesLeft: selectedConfig.steamPasses,
      saunaPassesLeft: selectedConfig.saunaPasses,
      latestReceipt: {
        receiptNo: nextReceiptNo,
        type: 'new',
        date: todayISO,
        plan,
        totalFee: calculatedTotal,
        amountPaid: paid,
        dueAmount: Math.max(0, calculatedTotal - paid),
        paymentMode,
        steamPassesIssued: selectedConfig.steamPasses,
        saunaPassesIssued: selectedConfig.saunaPasses,
      },
    };

    setMembers((prev) => [newMember, ...prev]);
    setNextReceiptNo((n) => n + 1);
    setFullName('');
    setPhone('');

    await generateAndShareBravoSlip(newMember, catalog);
  };

  const handleRenew = async (target: Member) => {
    const cfg = catalog[target.plan];
    const total = calculatePlanTotal(cfg);
    const status = getMembershipStatus(target.endDate, todayISO);
    const baseDate = status.state === 'expired' ? todayISO : target.endDate;
    const newEndDate = calculateExpiryDate(baseDate, cfg.durationMonths);

    const renewedMember: Member = {
      ...target,
      endDate: newEndDate,
      totalFee: target.totalFee + total,
      amountPaid: target.amountPaid + total,
      steamPassesLeft: target.steamPassesLeft + cfg.steamPasses,
      saunaPassesLeft: target.saunaPassesLeft + cfg.saunaPasses,
      latestReceipt: {
        receiptNo: nextReceiptNo,
        type: 'renewal',
        date: todayISO,
        plan: target.plan,
        totalFee: total,
        amountPaid: total,
        dueAmount: 0,
        paymentMode: 'Online',
        steamPassesIssued: cfg.steamPasses,
        saunaPassesIssued: cfg.saunaPasses,
      },
    };

    setMembers((prev) => prev.map((m) => (m.id === target.id ? renewedMember : m)));
    setNextReceiptNo((n) => n + 1);

    await generateAndShareBravoSlip(renewedMember, catalog);
  };

  const handleSendWhatsAppReminder = async (member: Member) => {
    const status = getMembershipStatus(member.endDate, todayISO);
    const msg = buildRenewalMessage(member, status);
    const digits = member.phone.replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const url = `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;
    if (waPhone && (await Linking.canOpenURL(url))) {
      await Linking.openURL(url);
    } else {
      await Share.share({ message: msg });
    }
  };

  return (
    
    <SafeAreaView style={styles.container}>
      {/* Branded Header */}
      <View style={styles.headerBanner}>
        <View style={styles.brandRow}>
          <Image
            source={require('./assets/bravo-logo.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.brandTitle}>BRAVO-2 GYM</Text>
            <Text style={styles.brandSub}>Next Receipt #{nextReceiptNo}</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable style={styles.headerPill} onPress={() => setShowSplash(true)}>
            <Text style={styles.headerPillText}>About</Text>
          </Pressable>
          <Pressable style={styles.headerPill} onPress={() => setEditModalOpen(true)}>
            <Text style={styles.headerPillText}>Edit Plans</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.body}>
        {/* KPI Dashboard Cards */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{stats.activeCount}</Text>
            <Text style={styles.kpiLabel}>Active</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={[styles.kpiValue, { color: '#D97706' }]}>{stats.expiringCount}</Text>
            <Text style={styles.kpiLabel}>Expiring Soon</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={[styles.kpiValue, { color: '#16A34A' }]}>₹{stats.collected}</Text>
            <Text style={styles.kpiLabel}>Collected</Text>
          </View>
        </View>

        {/* Registration & Fee Calculator Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>New Membership & PDF Slip</Text>
          <View style={styles.row}>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Member Full Name"
              style={[styles.input, { flex: 1.3 }]}
            />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Mobile No."
              keyboardType="phone-pad"
              style={[styles.input, { flex: 1 }]}
            />
          </View>

          <View style={styles.row}>
            {(['monthly', 'quarterly', 'yearly'] as PlanType[]).map((key) => (
              <Pressable
                key={key}
                onPress={() => handleSelectPlan(key)}
                style={[styles.chip, plan === key && styles.chipActive]}
              >
                <Text style={plan === key ? styles.chipTextActive : styles.chipText}>
                  {key.toUpperCase()} (₹{catalog[key].monthlyRate}/m)
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.row}>
            <TextInput
              value={paidText}
              onChangeText={setPaidText}
              keyboardType="numeric"
              placeholder="Amount Paid ₹"
              style={[styles.input, { flex: 1 }]}
            />
            {(['Cash', 'Online'] as PaymentMode[]).map((mode) => (
              <Pressable
                key={mode}
                onPress={() => setPaymentMode(mode)}
                style={[styles.chip, paymentMode === mode && styles.chipActive]}
              >
                <Text style={paymentMode === mode ? styles.chipTextActive : styles.chipText}>
                  {mode}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.previewBox}>
            <Text style={styles.previewText}>
              Total: ₹{calculatedTotal} • {selectedConfig.steamPasses} Steam,{' '}
              {selectedConfig.saunaPasses} Sauna • Valid till{' '}
              {calculateExpiryDate(todayISO, selectedConfig.durationMonths)}
            </Text>
          </View>

          <Pressable style={styles.primaryBtn} onPress={handleNewPurchase}>
            <Text style={styles.primaryBtnText}>Save & Generate PDF Receipt + Passes</Text>
          </Pressable>
        </View>

        {/* Search & Status Filter */}
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search member by name or phone..."
          style={styles.searchInput}
        />

        <View style={styles.row}>
          {(['all', 'active', 'expiring_soon', 'expired'] as FilterTab[]).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setFilter(tab)}
              style={[styles.chip, filter === tab && styles.chipActive]}
            >
              <Text style={filter === tab ? styles.chipTextActive : styles.chipText}>
                {tab.replace('_', ' ').toUpperCase()}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Member List */}
        <FlatList<Member>
          data={visibleMembers}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const status = getMembershipStatus(item.endDate, todayISO);
            const isExpired = status.state === 'expired';
            return (
              <View style={styles.memberItem}>
                <View style={styles.rowBetween}>
                  <Text style={styles.memberName}>{item.fullName}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: isExpired ? '#FEE2E2' : '#DCFCE7' },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: isExpired ? '#DC2626' : '#16A34A',
                      }}
                    >
                      {isExpired ? `Expired (${status.daysOverdue}d)` : `${status.daysLeft}d left`}
                    </Text>
                  </View>
                </View>

                <Text style={styles.meta}>
                  R.No #{item.latestReceipt.receiptNo} • {catalog[item.plan].label} • Exp:{' '}
                  {item.endDate}
                </Text>
                <Text style={styles.meta}>
                  Paid: ₹{item.amountPaid} • Passes: {item.steamPassesLeft} Steam,{' '}
                  {item.saunaPassesLeft} Sauna
                </Text>

                <View style={[styles.row, { marginTop: 8 }]}>
                  <Pressable
                    style={styles.secondaryBtn}
                    onPress={() => handleSendWhatsAppReminder(item)}
                  >
                    <Text style={styles.secondaryBtnText}>WhatsApp Reminder</Text>
                  </Pressable>
                  <Pressable style={styles.renewBtn} onPress={() => handleRenew(item)}>
                    <Text style={styles.renewBtnText}>Renew & Issue PDF</Text>
                  </Pressable>
                </View>
              </View>
            );
          }}
        />
      </View>

      <EditPlansModal
        visible={editModalOpen}
        catalog={catalog}
        onSave={setCatalog}
        onClose={() => setEditModalOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  headerBanner: {
    backgroundColor: '#183D8F',
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerLogo: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff' },
  brandTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  brandSub: { color: '#BFDBFE', fontSize: 11, fontWeight: '600' },
  headerActions: { flexDirection: 'row', gap: 6 },
  headerPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  headerPillText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  body: { flex: 1, padding: 12, gap: 8 },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  kpiValue: { fontSize: 18, fontWeight: '900', color: '#183D8F' },
  kpiLabel: { fontSize: 11, color: '#6B7280', fontWeight: '600', marginTop: 2 },
  card: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeading: { fontSize: 14, fontWeight: '800', color: '#183D8F' },
  row: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  input: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, padding: 8, fontSize: 13 },
  searchInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 8,
    fontSize: 13,
  },
  chip: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#fff',
  },
  chipActive: { backgroundColor: '#183D8F', borderColor: '#183D8F' },
  chipText: { fontSize: 11, color: '#111827' },
  chipTextActive: { fontSize: 11, color: '#fff', fontWeight: '700' },
  previewBox: { backgroundColor: '#EFF6FF', padding: 8, borderRadius: 8 },
  previewText: { fontSize: 12, fontWeight: '700', color: '#1E3A8A' },
  primaryBtn: { backgroundColor: '#183D8F', padding: 11, borderRadius: 8, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  memberItem: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  memberName: { fontSize: 15, fontWeight: '800', color: '#111827' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  meta: { fontSize: 12, color: '#4B5563' },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: '#16A34A',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  secondaryBtnText: { color: '#16A34A', fontWeight: '700', fontSize: 12 },
  renewBtn: {
    backgroundColor: '#183D8F',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  renewBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
});

