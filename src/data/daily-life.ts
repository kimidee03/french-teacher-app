import type { Pack } from './lessons';

// Tagalog lines (tl) and pronunciation hints (say) are a first draft: please check and correct them.
export const dailyLifePack: Pack = {
  id: 'dailylife',
  title: 'Vie quotidienne / Administration',
  sections: [
    {
      title: '1. Chez le médecin et à la pharmacie',
      phrases: [
        {
          fr: 'J’ai mal à la tête.',
          en: 'I have a headache.',
          tl: 'Masakit po ang ulo ko.',
          say: 'zhay mal a la TET',
        },
        {
          fr: 'J’ai mal au ventre.',
          en: 'I have a stomachache.',
          tl: 'Masakit po ang tiyan ko.',
          say: 'zhay mal oh VAHN-truh',
        },
        {
          fr: 'J’ai de la fièvre depuis deux jours.',
          en: 'I have had a fever for two days.',
          tl: 'Dalawang araw na po akong may lagnat.',
          say: 'zhay duh la FYEV-ruh duh-PWEE duh ZHOOR',
        },
        {
          fr: 'Je voudrais prendre rendez-vous avec le docteur.',
          en: 'I would like to make an appointment with the doctor.',
          tl: 'Gusto ko pong magpa-appointment sa doktor.',
          say: 'zhuh voo-DRAY PRAHN-druh rahn-day-VOO a-VEK luh dok-TUHR',
          note: 'Bring your carte Vitale (health insurance card) to the doctor and the pharmacy.',
        },
        {
          fr: 'J’ai une ordonnance.',
          en: 'I have a prescription.',
          tl: 'May reseta po ako.',
          say: 'zhay ewn or-do-NAHNS',
        },
        {
          fr: 'Avez-vous quelque chose contre la toux ?',
          en: 'Do you have something for a cough?',
          tl: 'May gamot po ba kayo sa ubo?',
          say: 'a-vay-VOO kel-kuh-SHOHZ KOHN-truh la TOO',
        },
        {
          fr: 'Combien de fois par jour ?',
          en: 'How many times a day?',
          tl: 'Ilang beses po sa isang araw?',
          say: 'kohn-BYAN duh FWA par ZHOOR',
        },
        {
          fr: 'Appelez une ambulance, s’il vous plaît !',
          en: 'Please call an ambulance!',
          tl: 'Pakitawag po ng ambulansya!',
          say: 'a-play-ewn-ahn-bew-LAHNS seel voo PLAY',
          note: 'Emergency numbers in France: 15 (SAMU, medical emergency), 18 (firefighters), 17 (police), 112 (European emergency number).',
        },
      ],
    },
    {
      title: '2. À la banque et à la poste',
      phrases: [
        {
          fr: 'Je voudrais ouvrir un compte.',
          en: 'I would like to open an account.',
          tl: 'Gusto ko pong magbukas ng account.',
          say: 'zhuh voo-DRAY oo-VREER uhn KOHNT',
        },
        {
          fr: 'Je voudrais envoyer de l’argent aux Philippines.',
          en: 'I would like to send money to the Philippines.',
          tl: 'Gusto ko pong magpadala ng pera sa Pilipinas.',
          say: 'zhuh voo-DRAY ahn-vwa-YAY duh lar-ZHAHN oh fee-lee-PEEN',
          note: 'Ask about the fees before you send.',
        },
        {
          fr: 'Quels sont les frais ?',
          en: 'What are the fees?',
          tl: 'Magkano po ang singil?',
          say: 'kel sohn lay FRAY',
        },
        {
          fr: 'J’ai perdu ma carte bancaire.',
          en: 'I lost my bank card.',
          tl: 'Nawala ko po ang bank card ko.',
          say: 'zhay pehr-DEW ma kart bahn-KEHR',
        },
        {
          fr: 'Je voudrais envoyer ce colis.',
          en: 'I would like to send this parcel.',
          tl: 'Gusto ko pong ipadala ang package na ito.',
          say: 'zhuh voo-DRAY ahn-vwa-YAY suh ko-LEE',
        },
        {
          fr: 'Un timbre pour l’étranger, s’il vous plaît.',
          en: 'A stamp for abroad, please.',
          tl: 'Isang selyo po para sa ibang bansa.',
          say: 'uhn TAN-bruh poor lay-trahn-ZHAY seel voo PLAY',
        },
      ],
    },
    {
      title: '3. Dans les transports',
      phrases: [
        {
          fr: 'Un ticket, s’il vous plaît.',
          en: 'One ticket, please.',
          tl: 'Isang ticket po.',
          say: 'uhn tee-KAY seel voo PLAY',
        },
        {
          fr: 'Je voudrais un pass Navigo.',
          en: 'I would like a Navigo pass.',
          tl: 'Gusto ko pong kumuha ng Navigo pass.',
          say: 'zhuh voo-DRAY uhn pas na-vee-GOH',
          note: 'Navigo is the transport pass for Paris and the Île-de-France region.',
        },
        {
          fr: 'Où est la station de métro la plus proche ?',
          en: 'Where is the nearest metro station?',
          tl: 'Nasaan po ang pinakamalapit na estasyon ng metro?',
          say: 'oo ay la sta-SYOHN duh may-TROH la plew PROSH',
        },
        {
          fr: 'Quel quai pour… ?',
          en: 'Which platform for…?',
          tl: 'Aling platform po papunta sa…?',
          say: 'kel KAY poor',
        },
        {
          fr: 'Ce train va à… ?',
          en: 'Does this train go to…?',
          tl: 'Papunta po ba sa… ang tren na ito?',
          say: 'suh TRAN va a',
        },
        {
          fr: 'Pouvez-vous me dire quand je dois descendre ?',
          en: 'Can you tell me when I should get off?',
          tl: 'Pwede po bang sabihin ninyo kung kailan ako bababa?',
          say: 'poo-vay-VOO muh DEER kahn zhuh DWA day-SAHN-druh',
        },
        {
          fr: 'Excusez-moi, je descends ici.',
          en: 'Excuse me, I am getting off here.',
          tl: 'Pasensya na po, bababa po ako dito.',
          say: 'ek-skew-zay-MWA zhuh day-SAHN ee-SEE',
        },
      ],
    },
    {
      title: '4. Faire les courses',
      phrases: [
        {
          fr: 'Combien ça coûte ?',
          en: 'How much is it?',
          tl: 'Magkano po ito?',
          say: 'kohn-BYAN sa KOOT',
        },
        {
          fr: 'Je cherche…',
          en: 'I am looking for…',
          tl: 'Hinahanap ko po ang…',
          say: 'zhuh SHERSH',
        },
        {
          fr: 'Je voudrais un kilo de…, s’il vous plaît.',
          en: 'I would like a kilo of…, please.',
          tl: 'Gusto ko po ng isang kilo ng…',
          say: 'zhuh voo-DRAY uhn kee-LOH duh seel voo PLAY',
        },
        {
          fr: 'Je voudrais un sac, s’il vous plaît.',
          en: 'I would like a bag, please.',
          tl: 'Pwede po bang makahingi ng bag?',
          say: 'zhuh voo-DRAY uhn SAK seel voo PLAY',
          note: 'In many shops bags are not free: ask for the price.',
        },
        {
          fr: 'Je paie par carte.',
          en: 'I pay by card.',
          tl: 'Magbabayad po ako gamit ang card.',
          say: 'zhuh PAY par KART',
        },
        {
          fr: 'Je peux avoir le ticket de caisse ?',
          en: 'Can I have the receipt?',
          tl: 'Pwede po bang makahingi ng resibo?',
          say: 'zhuh puh a-VWAR luh tee-KAY duh KES',
        },
      ],
    },
    {
      title: '5. Administration et papiers',
      phrases: [
        {
          fr: 'J’ai rendez-vous à la préfecture.',
          en: 'I have an appointment at the prefecture.',
          tl: 'May appointment po ako sa prefecture.',
          say: 'zhay rahn-day-VOO a la pray-fek-TEWR',
          note: 'The préfecture handles residence permits (titre de séjour).',
        },
        {
          fr: 'Je voudrais renouveler mon titre de séjour.',
          en: 'I would like to renew my residence permit.',
          tl: 'Gusto ko pong i-renew ang residence permit ko.',
          say: 'zhuh voo-DRAY ruh-noo-vuh-LAY mohn TEE-truh duh say-ZHOOR',
        },
        {
          fr: 'Quels documents dois-je apporter ?',
          en: 'Which documents do I need to bring?',
          tl: 'Anong mga dokumento po ang dapat kong dalhin?',
          say: 'kel do-kew-MAHN dwazh a-por-TAY',
        },
        {
          fr: 'Voici mon passeport.',
          en: 'Here is my passport.',
          tl: 'Heto po ang pasaporte ko.',
          say: 'vwa-SEE mohn pas-POR',
        },
        {
          fr: 'J’ai besoin d’un justificatif de domicile.',
          en: 'I need a proof of address.',
          tl: 'Kailangan ko po ng patunay ng tirahan.',
          say: 'zhay buh-ZWAN duhn zhews-tee-fee-ka-TEEF duh do-mee-SEEL',
        },
        {
          fr: 'Pouvez-vous m’aider à remplir ce formulaire ?',
          en: 'Can you help me fill in this form?',
          tl: 'Pwede po ba ninyo akong tulungang punan ang form na ito?',
          say: 'poo-vay-VOO may-DAY a rahn-PLEER suh for-mew-LEHR',
        },
        {
          fr: 'Pouvez-vous parler plus lentement, s’il vous plaît ?',
          en: 'Can you speak more slowly, please?',
          tl: 'Pwede po bang magsalita kayo nang mas mabagal?',
          say: 'poo-vay-VOO par-LAY plew lahnt-MAHN seel voo PLAY',
        },
        {
          fr: 'Où dois-je signer ?',
          en: 'Where do I sign?',
          tl: 'Saan po ako pipirma?',
          say: 'oo DWAZH see-NYAY',
        },
        {
          fr: 'Quand est-ce que j’aurai la réponse ?',
          en: 'When will I get the answer?',
          tl: 'Kailan po ako makakatanggap ng sagot?',
          say: 'kahn tes-kuh zhoh-RAY la ray-POHNS',
        },
      ],
    },
    {
      title: '6. Le logement et les voisins',
      phrases: [
        {
          fr: 'Il y a une fuite d’eau.',
          en: 'There is a water leak.',
          tl: 'May tagas po ng tubig.',
          say: 'eel ee a ewn FWEET DOH',
        },
        {
          fr: 'Le chauffage ne marche pas.',
          en: 'The heating is not working.',
          tl: 'Hindi po gumagana ang heater.',
          say: 'luh shoh-FAZH nuh MARSH pa',
        },
        {
          fr: 'Pouvez-vous réparer ça, s’il vous plaît ?',
          en: 'Can you fix this, please?',
          tl: 'Pwede po bang ayusin ninyo ito?',
          say: 'poo-vay-VOO ray-pa-RAY sa seel voo PLAY',
        },
        {
          fr: 'Quand est-ce que le loyer est dû ?',
          en: 'When is the rent due?',
          tl: 'Kailan po dapat bayaran ang upa?',
          say: 'kahn tes-kuh luh lwa-YAY eh DEW',
        },
        {
          fr: 'Bonjour, je suis votre nouveau voisin / nouvelle voisine.',
          en: 'Hello, I am your new neighbour. (voisin = man, voisine = woman)',
          tl: 'Magandang araw po, ako po ang bagong kapitbahay ninyo.',
          say: 'bon-ZHOOR, zhuh swee VO-truh noo-VOH vwa-ZAN / noo-VEL vwa-ZEEN',
        },
      ],
    },
  ],
};
