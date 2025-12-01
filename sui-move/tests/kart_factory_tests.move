#[test_only]
module suikart::kart_factory_tests {
    use suikart::kart_factory::{Self, Kart};
    use sui::test_scenario;
    use sui::test_utils;

    #[test]
    fun test_mint_starter_kart() {
        let user = @0xA;
        let mut scenario = test_scenario::begin(user);
        
        {
            kart_factory::mint_starter_kart(test_scenario::ctx(&mut scenario));
        };

        test_scenario::next_tx(&mut scenario, user);
        {
            let kart = test_scenario::take_from_sender<Kart>(&scenario);
            
            assert!(kart_factory::get_level(&kart) == 1, 0);
            assert!(kart_factory::get_speed(&kart) == 50, 1);
            assert!(kart_factory::get_acceleration(&kart) == 50, 2);
            assert!(kart_factory::get_handling(&kart) == 50, 3);
            assert!(kart_factory::get_rarity(&kart) == 1, 4);

            test_scenario::return_to_sender(&scenario, kart);
        };

        test_scenario::end(scenario);
    }

    #[test]
    fun test_upgrade_kart() {
        let user = @0xA;
        let mut scenario = test_scenario::begin(user);
        
        {
            kart_factory::mint_starter_kart(test_scenario::ctx(&mut scenario));
        };

        test_scenario::next_tx(&mut scenario, user);
        {
            let mut kart = test_scenario::take_from_sender<Kart>(&scenario);
            
            kart_factory::upgrade_kart(&mut kart, 10, 5, 8, test_scenario::ctx(&mut scenario));
            
            assert!(kart_factory::get_level(&kart) == 2, 0);
            assert!(kart_factory::get_speed(&kart) == 60, 1);
            assert!(kart_factory::get_acceleration(&kart) == 55, 2);
            assert!(kart_factory::get_handling(&kart) == 58, 3);

            test_scenario::return_to_sender(&scenario, kart);
        };

        test_scenario::end(scenario);
    }

    #[test]
    fun test_mint_premium_kart() {
        let user = @0xA;
        let mut scenario = test_scenario::begin(user);
        
        {
            kart_factory::mint_premium_kart(
                b"Racing Beast",
                80,
                70,
                75,
                3, // Epic rarity
                42,
                test_scenario::ctx(&mut scenario)
            );
        };

        test_scenario::next_tx(&mut scenario, user);
        {
            let kart = test_scenario::take_from_sender<Kart>(&scenario);
            
            assert!(kart_factory::get_speed(&kart) == 80, 0);
            assert!(kart_factory::get_acceleration(&kart) == 70, 1);
            assert!(kart_factory::get_handling(&kart) == 75, 2);
            assert!(kart_factory::get_rarity(&kart) == 3, 3);
            assert!(kart_factory::get_skin_id(&kart) == 42, 4);

            test_scenario::return_to_sender(&scenario, kart);
        };

        test_scenario::end(scenario);
    }
}
