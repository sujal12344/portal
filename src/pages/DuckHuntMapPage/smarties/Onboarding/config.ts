const stepInfo: Array<{ text: string; position: 'top' | 'bottom' }> = [
    {
        text: 'Hey, this is you',
        position: 'top',
    },
    {
        text: 'If you already have a Waves account, just sign in. If not, just proceed to catching your first egg.',
        position: 'bottom',
    },
    {
        text: 'This is a golden egg with a reward inside. Normally, you need a duck to lay them around, but the first 7 are on us.',
        position: 'top',
    },
    {
        text: 'This number shows how many golden eggs can spawn per day. It depends on duck parameters.',
        position: 'bottom',
    },
    {
        text: "This one shows the total number of eggs to be laid by your duck and how many are left. The number changes as eggs spawn. The duck's egg laying capacity can be recharged for a fee. At the start, you have 7 free eggs to hunt down.",
        position: 'bottom',
    },
    {
        text: 'This counter shows the total amount of your rewards. Check details in your profile.',
        position: 'bottom',
    },
    {
        text: 'Golden eggs have a limited lifetime. When it runs out, they disappear forever. Try not to miss any.',
        position: 'top',
    },
];

export default stepInfo;
