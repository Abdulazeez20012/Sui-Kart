/// KartFactory module - Mints starter karts and manages kart upgrades
module suikart::kart_factory {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::{Self, String};
    use sui::event;

    /// Error codes
    const EInvalidStats: u64 = 1;
    const EMaxLevelReached: u64 = 2;

    /// Kart object with stats and metadata
    struct Kart has key, store {
        id: UID,
        name: String,
        level: u8,
        speed: u8,
        acceleration: u8,
        handling: u8,
        rarity: u8, // 1=Common, 2=Rare, 3=Epic, 4=Legendary
        skin_id: u64,
        owner: address,
    }

    /// Event emitted when a new kart is minted
    struct KartMinted has copy, drop {
        kart_id: address,
        owner: address,
        name: String,
        rarity: u8,
    }

    /// Event emitted when a kart is upgraded
    struct KartUpgraded has copy, drop {
        kart_id: address,
        new_level: u8,
        new_speed: u8,
        new_acceleration: u8,
        new_handling: u8,
    }

    /// Mint a starter kart (free, called on first login)
    public entry fun mint_starter_kart(ctx: &mut TxContext) {
        let kart = Kart {
            id: object::new(ctx),
            name: string::utf8(b"Starter Kart"),
            level: 1,
            speed: 50,
            acceleration: 50,
            handling: 50,
            rarity: 1, // Common
            skin_id: 0,
            owner: tx_context::sender(ctx),
        };

        event::emit(KartMinted {
            kart_id: object::uid_to_address(&kart.id),
            owner: tx_context::sender(ctx),
            name: kart.name,
            rarity: kart.rarity,
        });

        transfer::public_transfer(kart, tx_context::sender(ctx));
    }

    /// Mint a premium kart with custom stats
    public entry fun mint_premium_kart(
        name: vector<u8>,
        speed: u8,
        acceleration: u8,
        handling: u8,
        rarity: u8,
        skin_id: u64,
        ctx: &mut TxContext
    ) {
        assert!(rarity >= 1 && rarity <= 4, EInvalidStats);
        assert!(speed <= 100 && acceleration <= 100 && handling <= 100, EInvalidStats);

        let kart = Kart {
            id: object::new(ctx),
            name: string::utf8(name),
            level: 1,
            speed,
            acceleration,
            handling,
            rarity,
            skin_id,
            owner: tx_context::sender(ctx),
        };

        event::emit(KartMinted {
            kart_id: object::uid_to_address(&kart.id),
            owner: tx_context::sender(ctx),
            name: kart.name,
            rarity: kart.rarity,
        });

        transfer::public_transfer(kart, tx_context::sender(ctx));
    }

    /// Upgrade kart stats
    public entry fun upgrade_kart(
        kart: &mut Kart,
        speed_boost: u8,
        acceleration_boost: u8,
        handling_boost: u8,
        _ctx: &mut TxContext
    ) {
        assert!(kart.level < 100, EMaxLevelReached);

        kart.level = kart.level + 1;
        kart.speed = min(kart.speed + speed_boost, 100);
        kart.acceleration = min(kart.acceleration + acceleration_boost, 100);
        kart.handling = min(kart.handling + handling_boost, 100);

        event::emit(KartUpgraded {
            kart_id: object::uid_to_address(&kart.id),
            new_level: kart.level,
            new_speed: kart.speed,
            new_acceleration: kart.acceleration,
            new_handling: kart.handling,
        });
    }

    /// Change kart skin
    public entry fun change_skin(kart: &mut Kart, new_skin_id: u64, _ctx: &mut TxContext) {
        kart.skin_id = new_skin_id;
    }

    /// Helper function to get minimum of two u8 values
    fun min(a: u8, b: u8): u8 {
        if (a < b) { a } else { b }
    }

    /// Getters for kart properties
    public fun get_level(kart: &Kart): u8 { kart.level }
    public fun get_speed(kart: &Kart): u8 { kart.speed }
    public fun get_acceleration(kart: &Kart): u8 { kart.acceleration }
    public fun get_handling(kart: &Kart): u8 { kart.handling }
    public fun get_rarity(kart: &Kart): u8 { kart.rarity }
    public fun get_skin_id(kart: &Kart): u64 { kart.skin_id }
    public fun get_owner(kart: &Kart): address { kart.owner }
}
