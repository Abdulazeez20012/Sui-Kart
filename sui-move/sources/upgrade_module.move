/// UpgradeModule - Manages upgrade items (Engine, Boost, Skin)
module suikart::upgrade_module {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::{Self, String};
    use sui::event;

    /// Upgrade item types
    const UPGRADE_TYPE_ENGINE: u8 = 1;
    const UPGRADE_TYPE_BOOST: u8 = 2;
    const UPGRADE_TYPE_SKIN: u8 = 3;

    /// Error codes
    const EInvalidUpgradeType: u64 = 1;

    /// Upgrade object that can be applied to karts
    struct Upgrade has key, store {
        id: UID,
        name: String,
        upgrade_type: u8,
        speed_bonus: u8,
        acceleration_bonus: u8,
        handling_bonus: u8,
        rarity: u8, // 1=Common, 2=Rare, 3=Epic, 4=Legendary
        visual_id: u64, // For skins
    }

    /// Event emitted when an upgrade is minted
    struct UpgradeMinted has copy, drop {
        upgrade_id: address,
        owner: address,
        name: String,
        upgrade_type: u8,
        rarity: u8,
    }

    /// Event emitted when an upgrade is consumed
    struct UpgradeConsumed has copy, drop {
        upgrade_id: address,
        applied_to_kart: address,
    }

    /// Mint an Engine upgrade
    public entry fun mint_engine_upgrade(
        name: vector<u8>,
        speed_bonus: u8,
        acceleration_bonus: u8,
        handling_bonus: u8,
        rarity: u8,
        ctx: &mut TxContext
    ) {
        let upgrade = Upgrade {
            id: object::new(ctx),
            name: string::utf8(name),
            upgrade_type: UPGRADE_TYPE_ENGINE,
            speed_bonus,
            acceleration_bonus,
            handling_bonus,
            rarity,
            visual_id: 0,
        };

        event::emit(UpgradeMinted {
            upgrade_id: object::uid_to_address(&upgrade.id),
            owner: tx_context::sender(ctx),
            name: upgrade.name,
            upgrade_type: upgrade.upgrade_type,
            rarity: upgrade.rarity,
        });

        transfer::public_transfer(upgrade, tx_context::sender(ctx));
    }

    /// Mint a Boost upgrade
    public entry fun mint_boost_upgrade(
        name: vector<u8>,
        speed_bonus: u8,
        acceleration_bonus: u8,
        rarity: u8,
        ctx: &mut TxContext
    ) {
        let upgrade = Upgrade {
            id: object::new(ctx),
            name: string::utf8(name),
            upgrade_type: UPGRADE_TYPE_BOOST,
            speed_bonus,
            acceleration_bonus,
            handling_bonus: 0,
            rarity,
            visual_id: 0,
        };

        event::emit(UpgradeMinted {
            upgrade_id: object::uid_to_address(&upgrade.id),
            owner: tx_context::sender(ctx),
            name: upgrade.name,
            upgrade_type: upgrade.upgrade_type,
            rarity: upgrade.rarity,
        });

        transfer::public_transfer(upgrade, tx_context::sender(ctx));
    }

    /// Mint a Skin upgrade
    public entry fun mint_skin_upgrade(
        name: vector<u8>,
        visual_id: u64,
        rarity: u8,
        ctx: &mut TxContext
    ) {
        let upgrade = Upgrade {
            id: object::new(ctx),
            name: string::utf8(name),
            upgrade_type: UPGRADE_TYPE_SKIN,
            speed_bonus: 0,
            acceleration_bonus: 0,
            handling_bonus: 0,
            rarity,
            visual_id,
        };

        event::emit(UpgradeMinted {
            upgrade_id: object::uid_to_address(&upgrade.id),
            owner: tx_context::sender(ctx),
            name: upgrade.name,
            upgrade_type: upgrade.upgrade_type,
            rarity: upgrade.rarity,
        });

        transfer::public_transfer(upgrade, tx_context::sender(ctx));
    }

    /// Consume an upgrade (called when applied to a kart)
    public entry fun consume_upgrade(upgrade: Upgrade, kart_address: address) {
        let Upgrade { 
            id, 
            name: _, 
            upgrade_type: _, 
            speed_bonus: _, 
            acceleration_bonus: _, 
            handling_bonus: _,
            rarity: _,
            visual_id: _,
        } = upgrade;

        event::emit(UpgradeConsumed {
            upgrade_id: object::uid_to_address(&id),
            applied_to_kart: kart_address,
        });

        object::delete(id);
    }

    /// Getters
    public fun get_upgrade_type(upgrade: &Upgrade): u8 { upgrade.upgrade_type }
    public fun get_speed_bonus(upgrade: &Upgrade): u8 { upgrade.speed_bonus }
    public fun get_acceleration_bonus(upgrade: &Upgrade): u8 { upgrade.acceleration_bonus }
    public fun get_handling_bonus(upgrade: &Upgrade): u8 { upgrade.handling_bonus }
    public fun get_rarity(upgrade: &Upgrade): u8 { upgrade.rarity }
    public fun get_visual_id(upgrade: &Upgrade): u64 { upgrade.visual_id }
}
