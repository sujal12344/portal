import { useEffect, useState } from 'react';

import useUserInfo from '$/hooks/hunt/useUserInfo';
import userService from '$/services/api/user';

const AddQuantityOfEggs = () => {
    const { data } = useUserInfo();
    const [quantityOfEgg, setQuantityOfEgg] = useState(data?.quantityOfEggs ?? 250);

    const changeQuantityOfEgg = (quantity: number) => {
        if (Number.isNaN(quantity)) return;

        return setQuantityOfEgg(quantity);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        await userService.updateQuantityOfEggs(data?.address ?? '', quantityOfEgg);
    };

    useEffect(() => {
        if (data?.quantityOfEggs) setQuantityOfEgg(data?.quantityOfEggs);
    }, [data]);

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                value={quantityOfEgg}
                onChange={({ target }) => changeQuantityOfEgg(Number(target.value))}
            />
            <button type="submit">Update</button>
        </form>
    );
};

export default AddQuantityOfEggs;
