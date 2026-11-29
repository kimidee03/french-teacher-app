import type { Pack } from './lessons';

// Tagalog lines (tl) and pronunciation hints (say) are a first draft: please check and correct them.
export const babysitterPack: Pack = {
  id: 'babysitter',
  title: 'Baby-sitter / Nounou',
  sections: [
    {
      title: '1. Rencontrer la famille',
      phrases: [
        {
          fr: 'Bonjour, je suis la baby-sitter.',
          en: 'Hello, I am the babysitter.',
          tl: 'Magandang araw po, ako po ang babysitter.',
          say: 'bon-ZHOOR, zhuh swee la bay-bee-see-TUHR',
          note: '"Baby-sitter" is for occasional care. "Nounou" is a regular nanny.',
        },
        {
          fr: 'Comment s’appelle votre enfant ?',
          en: 'What is your child’s name?',
          tl: 'Ano po ang pangalan ng anak ninyo?',
          say: 'ko-MAHN sa-PEL vo-truh ahn-FAHN',
        },
        {
          fr: 'Quel âge a-t-il ?',
          en: 'How old is he? (for a girl: a-t-elle)',
          tl: 'Ilang taon na po siya?',
          say: 'kel ahzh a-TEEL',
        },
        {
          fr: 'Y a-t-il des allergies ?',
          en: 'Are there any allergies?',
          tl: 'May allergy po ba siya?',
          say: 'ee a-teel day za-lehr-ZHEE',
          note: 'Always ask this before giving food.',
        },
      ],
    },
    {
      title: '2. La routine',
      phrases: [
        {
          fr: 'Qu’est-ce que je dois lui donner à manger ?',
          en: 'What should I give him to eat?',
          tl: 'Ano po ang dapat kong ipakain sa kanya?',
          say: 'kes-kuh zhuh DWA lwee do-NAY a mahn-ZHAY',
        },
        {
          fr: 'À quelle heure se couche-t-il ?',
          en: 'What time does he go to bed?',
          tl: 'Anong oras po siya matutulog?',
          say: 'a kel UR suh koosh-TEEL',
        },
        {
          fr: 'Il a besoin de sa sieste.',
          en: 'He needs his nap.',
          tl: 'Kailangan na po niyang umidlip.',
          say: 'eel a buh-ZWAN duh sa SYEST',
        },
        {
          fr: 'le biberon',
          en: 'baby bottle',
          tl: 'bote ng gatas',
          say: 'luh bee-buh-RON',
        },
        {
          fr: 'la couche',
          en: 'diaper',
          tl: 'lampin / diaper',
          say: 'la KOOSH',
        },
        {
          fr: 'le goûter',
          en: 'afternoon snack',
          tl: 'meryenda',
          say: 'luh goo-TAY',
          note: 'In France children have their goûter around 4 pm.',
        },
        {
          fr: 'le doudou',
          en: 'comfort toy or blanket',
          tl: 'paboritong stuffed toy o kumot ng bata',
          say: 'luh doo-DOO',
          note: 'Very important for many children. Ask where it is at bedtime.',
        },
      ],
    },
    {
      title: '3. Jouer et sécurité (avec l’enfant)',
      phrases: [
        {
          fr: 'On va jouer !',
          en: 'Let’s play!',
          tl: 'Maglaro tayo!',
          say: 'ohn va zhoo-AY',
        },
        {
          fr: 'Attention, c’est chaud !',
          en: 'Careful, it’s hot!',
          tl: 'Ingat, mainit!',
          say: 'a-tahn-SYON, say SHOH',
        },
        {
          fr: 'Ne touche pas, c’est dangereux.',
          en: 'Don’t touch, it’s dangerous.',
          tl: 'Huwag mong hawakan, delikado.',
          say: 'nuh toosh pa, say dahn-zhuh-RUH',
          note: 'With children use "tu", the friendly form.',
        },
        {
          fr: 'On se lave les mains.',
          en: 'Let’s wash our hands.',
          tl: 'Maghugas tayo ng kamay.',
          say: 'ohn suh lav lay MAN',
        },
        {
          fr: 'Viens ici, s’il te plaît.',
          en: 'Come here, please.',
          tl: 'Halika rito, pakiusap.',
          say: 'vyan ee-SEE, seel tuh PLAY',
        },
      ],
    },
    {
      title: '4. Parler aux parents',
      phrases: [
        {
          fr: 'Il a bien mangé et il a dormi.',
          en: 'He ate well and he slept.',
          tl: 'Maayos po siyang kumain at natulog.',
          say: 'eel a byan mahn-ZHAY ay eel a dor-MEE',
        },
        {
          fr: 'Il a pleuré un peu, mais ça va.',
          en: 'He cried a little, but he is fine.',
          tl: 'Umiyak po siya nang kaunti, pero okay lang po.',
          say: 'eel a pluh-RAY uhn puh, may sa va',
        },
        {
          fr: 'Il a de la fièvre.',
          en: 'He has a fever.',
          tl: 'May lagnat po siya.',
          say: 'eel a duh la FYEV-ruh',
          note: 'Tell the parents right away if a child seems ill.',
        },
        {
          fr: 'Je vous appelle s’il y a un problème.',
          en: 'I will call you if there is a problem.',
          tl: 'Tatawagan ko po kayo kung may problema.',
          say: 'zhuh voo za-PEL seel ee a uhn pro-BLEM',
        },
        {
          fr: 'À quelle heure rentrez-vous ?',
          en: 'What time are you coming home?',
          tl: 'Anong oras po kayo uuwi?',
          say: 'a kel UR rahn-tray-VOO',
        },
      ],
    },
  ],
};
