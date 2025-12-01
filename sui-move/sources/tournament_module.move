/// TournamentModule - Manages tournament registration, escrow, and payouts
module suikart::tournament_module {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::balance::{Self, Balance};
    use std::string::{Self, String};
    use sui::event;
    use std::vector;

    /// Error codes
    const ETournamentNotActive: u64 = 1;
    const EInsufficientFunds: u64 = 2;
    const EAlreadyRegistered: u64 = 3;
    const ETournamentFull: u64 = 4;
    const ENotAuthorized: u64 = 5;

    /// Tournament object
    struct Tournament has key, store {
        id: UID,
        name: String,
        entry_fee: u64,
        prize_pool: Balance<SUI>,
        max_participants: u64,
        participants: vector<address>,
        is_active: bool,
        organizer: address,
    }

    /// Tournament registration event
    struct PlayerRegistered has copy, drop {
        tournament_id: address,
        player: address,
        entry_fee: u64,
    }

    /// Tournament payout event
    struct WinnerPaid has copy, drop {
        tournament_id: address,
        winner: address,
        amount: u64,
    }

    /// Create a new tournament
    public entry fun create_tournament(
        name: vector<u8>,
        entry_fee: u64,
        max_participants: u64,
        ctx: &mut TxContext
    ) {
        let tournament = Tournament {
            id: object::new(ctx),
            name: string::utf8(name),
            entry_fee,
            prize_pool: balance::zero<SUI>(),
            max_participants,
            participants: vector::empty<address>(),
            is_active: true,
            organizer: tx_context::sender(ctx),
        };

        transfer::share_object(tournament);
    }

    /// Register for a tournament and escrow entry fee
    public entry fun register(
        tournament: &mut Tournament,
        payment: Coin<SUI>,
        ctx: &mut TxContext
    ) {
        assert!(tournament.is_active, ETournamentNotActive);
        assert!(
            vector::length(&tournament.participants) < tournament.max_participants,
            ETournamentFull
        );

        let player = tx_context::sender(ctx);
        assert!(!vector::contains(&tournament.participants, &player), EAlreadyRegistered);
        assert!(coin::value(&payment) >= tournament.entry_fee, EInsufficientFunds);

        // Add entry fee to prize pool
        let payment_balance = coin::into_balance(payment);
        balance::join(&mut tournament.prize_pool, payment_balance);

        // Add player to participants
        vector::push_back(&mut tournament.participants, player);

        event::emit(PlayerRegistered {
            tournament_id: object::uid_to_address(&tournament.id),
            player,
            entry_fee: tournament.entry_fee,
        });
    }

    /// Payout winner (called by organizer or automated system)
    public entry fun payout_winner(
        tournament: &mut Tournament,
        winner: address,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == tournament.organizer, ENotAuthorized);
        assert!(tournament.is_active, ETournamentNotActive);

        let prize_amount = balance::value(&tournament.prize_pool);
        let prize = coin::from_balance(
            balance::split(&mut tournament.prize_pool, prize_amount),
            ctx
        );

        transfer::public_transfer(prize, winner);

        tournament.is_active = false;

        event::emit(WinnerPaid {
            tournament_id: object::uid_to_address(&tournament.id),
            winner,
            amount: prize_amount,
        });
    }

    /// Payout top 3 winners with split percentages
    public entry fun payout_top_three(
        tournament: &mut Tournament,
        first_place: address,
        second_place: address,
        third_place: address,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == tournament.organizer, ENotAuthorized);
        assert!(tournament.is_active, ETournamentNotActive);

        let total_prize = balance::value(&tournament.prize_pool);
        
        // Split: 50% first, 30% second, 20% third
        let first_amount = (total_prize * 50) / 100;
        let second_amount = (total_prize * 30) / 100;
        let third_amount = total_prize - first_amount - second_amount;

        // Transfer prizes
        transfer::public_transfer(
            coin::from_balance(balance::split(&mut tournament.prize_pool, first_amount), ctx),
            first_place
        );
        transfer::public_transfer(
            coin::from_balance(balance::split(&mut tournament.prize_pool, second_amount), ctx),
            second_place
        );
        transfer::public_transfer(
            coin::from_balance(balance::split(&mut tournament.prize_pool, third_amount), ctx),
            third_place
        );

        tournament.is_active = false;

        event::emit(WinnerPaid {
            tournament_id: object::uid_to_address(&tournament.id),
            winner: first_place,
            amount: first_amount,
        });
    }

    /// Close tournament without payout (refund participants)
    public entry fun cancel_tournament(
        tournament: &mut Tournament,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == tournament.organizer, ENotAuthorized);
        assert!(tournament.is_active, ETournamentNotActive);

        let total_refund = balance::value(&tournament.prize_pool);
        let participant_count = vector::length(&tournament.participants);
        
        if (participant_count > 0) {
            let refund_per_participant = total_refund / participant_count;
            let mut i = 0;
            while (i < participant_count) {
                let participant = *vector::borrow(&tournament.participants, i);
                transfer::public_transfer(
                    coin::from_balance(
                        balance::split(&mut tournament.prize_pool, refund_per_participant),
                        ctx
                    ),
                    participant
                );
                i = i + 1;
            };
        };

        tournament.is_active = false;
    }

    /// Getters
    public fun get_entry_fee(tournament: &Tournament): u64 { tournament.entry_fee }
    public fun get_prize_pool(tournament: &Tournament): u64 { 
        balance::value(&tournament.prize_pool) 
    }
    public fun get_participant_count(tournament: &Tournament): u64 { 
        vector::length(&tournament.participants) 
    }
    public fun is_active(tournament: &Tournament): bool { tournament.is_active }
}
